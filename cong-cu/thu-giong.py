"""Thu giọng kể cho các truyện cổ tích bằng VieNeu-TTS v3 Turbo (github.com/pnnbao97/VieNeu-TTS, Apache-2.0).

Chạy trong môi trường đã cài vieneu, từ thư mục ứng dụng:
  python cong-cu/thu-giong.py --may <thư mục bộ giọng> --giong qa ct-tam-cam ct-thach-sanh
  python cong-cu/thu-giong.py --may <thư mục bộ giọng> --giong qa --het --phan 1/2
Mặc định là qa (Quỳnh Anh, nữ, miền Bắc). Còn có nl (Ngọc Linh), tm (Thiện Minh), pv (phân vai).
Truyện đã thu đúng giọng, đúng lời thì bỏ qua, nên dừng giữa chừng rồi chạy lại vẫn tiếp tục được.
Máy chạy pin thì tự nghỉ, cắm sạc lại thu tiếp (thêm --ca-pin để thu cả khi chạy pin).
Lời và nhân vật từng câu nằm trong cong-cu/vai.json, lấy từ chính cách chia lời thoại của ứng dụng.
"""
import argparse, ctypes, glob, hashlib, json, os, sys, time
import numpy as np

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RA, MOC = os.path.join(GOC, "giong"), os.path.join(GOC, "giong", "moc")
SR, SR_RA = 48000, 24000
KE = {"qa": "Quỳnh Anh", "nl": "Ngọc Linh", "tm": "Thiện Minh", "pv": "Quỳnh Anh"}

# Phân vai: mỗi nhóm nhân vật có vài giọng hợp, trong một truyện thì cố không để hai người trùng giọng
NHOM = {"tre": ["Trúc Ly", "Mỹ Duyên", "Thục Đoan"], "nu": ["Trúc Ly", "Ngọc Linh", "Thục Đoan", "Mỹ Duyên"], "ba": ["Ngọc Linh", "Kim Thanh", "Thục Đoan"],
        "trai": ["Thanh Bình", "Thiện Minh", "Thái Sơn"], "ong": ["Thiền Tâm Đức", "Thiện Minh", "Đức Trí"], "vua": ["Thiện Minh", "Đức Trí", "Thiền Tâm Đức"], "du": ["Đức Trí", "Thái Sơn", "Thanh Bình"]}
HINH = {"tre": "be tho chuot chim ca mam sau sodua caydao", "nu": "nang cong phuong lua meo trang", "ba": "ba bac bosua", "trai": "chang ga khi cho ech cua trau",
        "ong": "ong_ ongbut rua mattroi", "vua": "vua rongviet voi heo", "du": "bo quan quy ho khonglo gau ran coi"}
THUOC = {h: n for n, ds in HINH.items() for h in ds.split()}

def phan_vai(doan):
    vai, dung = {}, []
    for ma, ten, _ in (m for d in doan for c in d for m in c):
        if not ma or ma in vai: continue
        hinh = ma[:ma.index("{")]; n = THUOC.get(hinh, "trai")
        if hinh in ("nang", "ca") and ("mẹ" in ten or "thím" in ten or ten == "bà"): n = "ba"
        g = next((x for x in NHOM[n] if x not in dung), NHOM[n][0]); vai[ma] = g; dung.append(g)
    return vai

def got(a):  # bỏ khoảng lặng hai đầu, vuốt nhẹ mép để không có tiếng tách
    k = np.flatnonzero(np.abs(a) > .008)
    if not len(k): return a
    a = a[max(0, k[0] - SR // 50): k[-1] + SR // 12].copy(); n = SR // 200
    a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a

def thay(tam, that):  # tệp đang được đọc thì Windows không cho thay, chờ một chút rồi thử lại
    for k in range(20):
        try: return os.replace(tam, that)
        except PermissionError:
            if k == 19: raise
            time.sleep(.3)

def ghi_muc():
    muc = {}
    for f in glob.glob(os.path.join(MOC, "*.json")):
        ma, i = os.path.basename(f)[:-5].split(".", 1); muc.setdefault(i, {})[ma] = json.load(open(f, encoding="utf8"))
    tam = os.path.join(RA, f"muc-luc.{os.getpid()}.tam")
    with open(tam, "w", encoding="utf8", newline="\n") as f:
        f.write("// Mốc thời gian của giọng kể thu sẵn. Tệp này do cong-cu/thu-giong.py ghi ra.\nwindow.GIONG_THU = {\n" + ",\n".join(f"{json.dumps(k)}: {json.dumps(v, separators=(',', ':'))}" for k, v in sorted(muc.items())) + "\n};\n")
    thay(tam, os.path.join(RA, "muc-luc.js"))

class Nguon(ctypes.Structure): _fields_ = [("ac", ctypes.c_ubyte)] + [(x, ctypes.c_ubyte) for x in "abc"] + [("d", ctypes.c_ulong), ("e", ctypes.c_ulong)]
def co_dien():
    if os.name != "nt": return True
    n = Nguon(); ctypes.windll.kernel32.GetSystemPowerStatus(ctypes.byref(n)); return n.ac != 0
def giu_thuc(bat):  # đang thu thì không cho máy tự ngủ, màn hình vẫn tắt bình thường
    if os.name == "nt": ctypes.windll.kernel32.SetThreadExecutionState(0x80000001 if bat else 0x80000000)

def main():
    p = argparse.ArgumentParser(); p.add_argument("--may", required=True); p.add_argument("--giong", default="qa"); p.add_argument("--het", action="store_true"); p.add_argument("--phan", default="1/1"); p.add_argument("--luong", type=int, default=3); p.add_argument("--ca-pin", action="store_true"); p.add_argument("id", nargs="*")
    o = p.parse_args(); kho = json.load(open(os.path.join(GOC, "cong-cu", "vai.json"), encoding="utf8")); ds = list(kho) if o.het else o.id; giong = o.giong.split(",")
    if not ds or [i for i in ds if i not in kho] or [g for g in giong if g not in KE]: sys.exit("Sai tên truyện hoặc tên giọng")
    # Quỳnh Anh và phân vai đi cùng lượt vì dùng chung lời dẫn
    luot = [x for x in ([g for g in ("qa", "pv") if g in giong], *[[g] for g in giong if g in ("nl", "tm")]) if x]
    a, b = map(int, o.phan.split("/")); viec = [(i, l) for l in luot for i in ds][a - 1::b]
    import soundfile as sf, soxr
    from vieneu import Vieneu
    may = Vieneu(backend="onnx", backbone_repo=os.path.join(o.may, "giong"), onnx_dir=os.path.join(o.may, "giong"), codec_dir=os.path.join(o.may, "codec"), threads=o.luong)
    os.makedirs(MOC, exist_ok=True)

    def cho_dien():
        if o.ca_pin or co_dien(): return
        print("Máy đang chạy pin, tạm nghỉ chờ cắm sạc", flush=True); giu_thuc(False)
        while not co_dien(): time.sleep(20)
        print("Đã có điện, thu tiếp", flush=True); giu_thuc(True)

    def thu(c, g, nho):
        c = c.strip().strip("“”\"").strip()
        if not any(x.isalnum() for x in c): return 0, np.zeros(0, np.float32)
        if (c, g) in nho: return nho[c, g]
        cho_dien()
        # Đọc lạc nhịp (quá nhanh, quá chậm so với số chữ) thì đọc lại, giữ bản gần nhịp thường nhất
        n, hay = len(c.split()), None
        for _ in range(3):
            x = got(np.asarray(may.infer(c, voice=g), np.float32).ravel()); lech = abs(np.log(max(len(x) / SR, .05) / (n * .27 + .25)))
            if hay is None or lech < hay[0]: hay = (lech, x)
            if lech < .5: break
        t = hay[1][np.abs(hay[1]) > .01]  # các giọng to bằng nhau
        if len(t): hay = (hay[0], hay[1] * min(.09 / (np.sqrt(np.mean(t ** 2)) + 1e-9), .95 / np.abs(hay[1]).max()))
        nho[c, g] = hay; return hay

    giu_thuc(True)
    for k, (i, l) in enumerate(viec, 1):
        doan, nho = kho[i], {}; vai = phan_vai(doan)
        for ma in l:
            v = hashlib.sha1(json.dumps([KE[ma], vai if ma == "pv" else 0, 2, doan], ensure_ascii=False).encode()).hexdigest()[:8]
            tep, ghi = os.path.join(RA, ma, i + ".mp3"), os.path.join(MOC, f"{ma}.{i}.json"); os.makedirs(os.path.dirname(tep), exist_ok=True)
            if os.path.exists(tep) and os.path.exists(ghi) and json.load(open(ghi, encoding="utf8"))["v"] == v: continue
            t0, manh, moc, x, nghi_ngo = time.time(), [], [], 0, []
            def them(a):
                nonlocal x
                manh.append(a); x += len(a)
            lang = lambda s: them(np.zeros(int(SR * s), np.float32))
            lang(.25)
            for d in doan:
                for c in d:
                    moc.append(round(x / SR, 2))
                    # Một giọng thì đọc liền cả câu; phân vai thì mỗi mảnh một giọng
                    cum = [(KE[ma], " ".join(m[2] for m in c))] if ma != "pv" or not any(vai.get(m[0]) for m in c) else [(vai.get(m[0], KE[ma]), m[2]) for m in c]
                    for q, (g, chu) in enumerate(cum):
                        if q: lang(.18)
                        lech, a = thu(chu, g, nho); them(a)
                        if lech >= .5: nghi_ngo.append(chu[:50])
                    lang(.38)
                lang(.5)
            het = round(x / SR, 2); lang(.5); them(thu("Truyện đến đây là hết rồi. Chúc các con ngủ ngon.", KE[ma], nho)[1]); lang(.5)
            a = soxr.resample(np.concatenate(manh), SR, SR_RA); a = a * min(1, .95 / (np.abs(a).max() + 1e-9))
            sf.write(tep + ".tam", a, SR_RA, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=.8); thay(tep + ".tam", tep)
            with open(ghi + ".tam", "w", encoding="utf8") as f: json.dump({"v": v, "d": round(len(a) / SR_RA, 1), "het": het, "t": moc}, f, separators=(",", ":"))
            thay(ghi + ".tam", ghi); ghi_muc()
            print(f"{k}/{len(viec)} {i} {ma}: {len(moc)} câu, {len(a)/SR_RA/60:.1f} phút, {os.path.getsize(tep)/1e6:.1f} MB, thu mất {(time.time()-t0)/60:.1f} phút" + (", nên nghe lại: " + " | ".join(nghi_ngo) if nghi_ngo else ""), flush=True)
    giu_thuc(False); print("XONG", flush=True)

if __name__ == "__main__": main()
