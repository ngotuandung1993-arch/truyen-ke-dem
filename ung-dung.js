"use strict";
{
const $ = id => document.getElementById(id);
const an = s => String(s).replace(/[&<>"']/g, k => "&#" + k.charCodeAt(0) + ";");
const gan = (id, v) => { $(id).value = v; };

/* ---------- Dữ liệu trên máy ---------- */
const lay = (k, d) => { try { return JSON.parse(localStorage.getItem("tkd." + k)) ?? d; } catch { return d; } };
const luu = (k, v) => { try { localStorage.setItem("tkd." + k, JSON.stringify(v)); return true; } catch { return false; } };
const cd = Object.assign({ ten: "", be: "", tuoi: 0, giong: "", toc: .85, am: 1, dem: "auto", xem: true, sangTac: false, nhac: "", amNen: .4, tenTep: "", hen: 20, so: 1, co: 1 }, lay("caidat", {}));
const luuCd = () => luu("caidat", cd);
let rieng = lay("rieng", []), thich = lay("thich", []);
const viTri = lay("vitri", {});     // id -> câu đang nghe dở
const daNghe = lay("danghe", {});   // id -> thời điểm nghe hết gần nhất

let cuaDb;
function db(kieu, viec) {
  cuaDb ||= new Promise((ok, hong) => {
    const r = indexedDB.open("truyen-ke-dem", 2);
    r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains("tep")) r.result.createObjectStore("tep"); };
    r.onsuccess = () => ok(r.result); r.onerror = () => hong(r.error);
  });
  return cuaDb.then(d => new Promise((ok, hong) => {
    const t = d.transaction("tep", kieu), q = viec(t.objectStore("tep"));
    t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => hong(t.error);
  }));
}

/* ---------- Kho truyện ---------- */
const XUA = t => t.id.startsWith("ct-"), SANG_TAC = "Truyện sáng tác";
const CHU_DE = () => [["Cổ tích", "ct-tam-cam"], ["Truyền thuyết", "ct-thanh-giong"], ["Sự tích", "ct-chu-cuoi"], ["Loài vật", "ct-coc-kien-troi"], ...(cd.sangTac ? [[SANG_TAC, "ca-voi"]] : [])];
window.KHO_TRUYEN.forEach(t => { if (XUA(t)) t.keLai = 1; else t.chuDe = SANG_TAC; });
// Trộn thứ tự cố định để các chủ đề xen kẽ nhau trong thư viện
const tron = s => { let h = 7; for (const k of s) h = (h * 31 + k.charCodeAt(0)) % 99991; return h; };
window.KHO_TRUYEN.sort((a, b) => tron(a.id) - tron(b.id));
// Truyện sáng tác chỉ hiện khi bật trong Cài đặt; đã yêu thích thì vẫn nằm trong mục Yêu thích
const tatCa = () => [...rieng, ...window.KHO_TRUYEN.filter(t => cd.sangTac || XUA(t))];
const tim = id => rieng.find(t => t.id === id) || window.KHO_TRUYEN.find(t => t.id === id);
const soChu = t => t._n ||= t.noi.trim().split(/\s+/).length + 15;
// Đo thật với giọng Hoài My trong Edge: khoảng 124 chữ một phút ở tốc độ 0,9
const phut = (t, toc = .85) => thuSan(t) ? thuSan(t).d / 60 / nhip(toc) : soChu(t) / (136 * toc);
const doDai = t => { const p = phut(t); return p < 5 ? "ngan" : p < 10 ? "vua" : "dai"; };
const hopTuoi = (t, tuoi) => !tuoi || !t.tuoi || (t.tuoi[0] <= tuoi + 1 && t.tuoi[1] >= tuoi);
const dsTen = () => cd.ten.split(/[,;]/).map(s => s.trim()).filter(Boolean);
const goiTen = () => { const d = dsTen(); return d.length > 1 ? d.slice(0, -1).join(", ") + " và " + d[d.length - 1] : d[0] || ""; };
const tenBe = () => { const d = dsTen(); return d.includes(cd.be) ? cd.be : d[0] || "bé Na"; };
const dienTen = (s, dauCau) => s.replace(/\{be\}/g, (_, i) => { const n = tenBe(); return dauCau && i === 0 ? n[0].toUpperCase() + n.slice(1) : n; });
const tenTruyen = t => dienTen(t.ten, true);
const moTa = t => [t.chuDe || "Truyện nhà mình", "khoảng " + Math.max(1, Math.round(phut(t, cd.toc))) + " phút"].join(", ");

// Ngẫu nhiên, ưu tiên truyện chưa nghe, rồi tới nửa số truyện đã nghe lâu nhất
function ngauNhien(bo = []) {
  let d = tatCa().filter(t => !bo.includes(t.id) && hopTuoi(t, cd.tuoi));
  if (!d.length) d = tatCa().filter(t => t.id !== bo[bo.length - 1]);
  const moi = d.filter(t => !daNghe[t.id]);
  if (moi.length) d = moi; else d = d.sort((a, b) => daNghe[a.id] - daNghe[b.id]).slice(0, Math.ceil(d.length / 2));
  return d[Math.random() * d.length | 0];
}

/* ---------- Các trang ---------- */
const TRANG = ["trang-chu", "thu-vien", "do-vui", "to-mau", "yeu-thich", "cai-dat"];
let trang = "trang-chu", locChuDe = "";
const HOC = id => window.HOC_CUNG[id];
// Mồng một Tết các năm tới
const TET = ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-02"];
const biaNho = {};
const hinh = id => biaNho[id] ||= window.veBia(id);
// Truyện cổ tích có tranh màu nước; không lấy được tệp tranh thì quay về hình vẽ sẵn trong ứng dụng
window.thayTranh = i => { i.outerHTML = hinh(i.dataset.id); };
const tepTranh = id => `tranh/${id}.jpg`;
const coTranh = id => /^ct-[a-z-]+$/.test(id);
const bia = id => coTranh(id) ? `<img class="mau" src="${tepTranh(id)}" data-id="${id}" alt="" width="920" height="690" loading="lazy" decoding="async" draggable="false" onerror="thayTranh(this)">` : hinh(id);
const TIM = '<svg class="ic" viewBox="0 0 24 24"><path d="M12 20S3.500 15 3.500 9A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2c0 6-8.500 11-8.500 11z"/></svg>';
const the = t => `<div class="the"><button data-mo="${an(t.id)}"><span class="bia">${bia(t.id)}</span><h3>${an(tenTruyen(t))}</h3><small>${an(moTa(t))}</small></button><button class="tim" data-thich="${an(t.id)}" aria-pressed="${thich.includes(t.id)}" aria-label="Yêu thích ${an(tenTruyen(t))}">${TIM}</button></div>`;

function di(den) {
  trang = TRANG.includes(den) ? den : "trang-chu";
  if (S.t) { dung(); S.t = null; }
  $("doc").hidden = $("may").hidden = true; document.body.classList.remove("dangdoc");
  TRANG.forEach(x => { $(x).hidden = x !== trang; });
  document.querySelectorAll("nav [data-trang]").forEach(b => b.dataset.trang === trang ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (location.hash.slice(1) !== trang) { try { history.replaceState(null, "", "#" + trang); } catch {} }
  imLang(); veTrang(); window.CHOI.ve(trang, K); scrollTo(0, 0);
}
function veTrang() {
  datDem();
  if (trang === "trang-chu") {
    $("chao").textContent = goiTen() ? "Chào " + goiTen() + ", tối nay nghe truyện gì?" : "Tối nay mình nghe truyện gì?";
    const id = lay("cuoi", ""), t = tim(id), o = $("tiep");
    o.hidden = !(t && viTri[id] > 0 && tatCa().includes(t));
    if (!o.hidden) {
      const pt = Math.min(96, Math.round(viTri[id] / chiaCau(t).flat().length * 100));
      o.innerHTML = `<div class="bia">${bia(id)}</div><div><p>Đang nghe dở</p><h2>${an(tenTruyen(t))}</h2><div class="vach"><i style="width:${pt}%"></i></div></div><button class="chinh" data-nghe="${an(id)}">Nghe tiếp</button>`;
    }
    // Gợi ý đổi theo ngày
    const ng = Math.floor(Date.now() / 864e5), hop = tatCa().filter(t => hopTuoi(t, cd.tuoi));
    const goi = Array.from({ length: Math.min(8, hop.length) }, (_, i) => hop[(ng * 5 + i * 7) % hop.length]).filter((t, i, a) => a.indexOf(t) === i);
    // Truyện lớn của tối nay phải có lời giới thiệu
    const lon = goi.find(t => HOC(t.id)) || goi[0];
    $("goiY").innerHTML = `<article class="lon"><button class="bia" data-mo="${an(lon.id)}" aria-label="Mở truyện ${an(tenTruyen(lon))}">${bia(lon.id)}</button><div><h3>${an(tenTruyen(lon))}</h3><p>${an(HOC(lon.id)?.[0] || "")}</p><small>${an(moTa(lon))}${lon.tuoi ? ", từ " + lon.tuoi[0] + " tuổi" : ""}</small><button class="chinh" data-nghe="${an(lon.id)}">Nghe truyện này</button></div></article><div class="ba">${goi.filter(t => t !== lon).slice(0, 3).map(t => `<button data-mo="${an(t.id)}"><span>${bia(t.id)}</span><b>${an(tenTruyen(t))}<small>${an(moTa(t))}</small></b></button>`).join("")}</div>`;
    $("baiHoc").innerHTML = window.BAI_HOC.map(([k, a, b]) => `<button data-bai="${k}">${a}<small>${b}</small></button>`).join("");
    const nay = new Date(); nay.setHours(0, 0, 0, 0);
    const con = TET.map(d => Math.round((new Date(d + "T00:00") - nay) / 864e5)).find(d => d >= -9);
    $("tet").hidden = !(con <= 45);
    if (con <= 45) { $("tetChu").textContent = con > 0 ? "Còn " + con + " ngày nữa là Tết" : con === 0 ? "Hôm nay mồng một Tết" : "Truyện ngày Tết"; $("dsTet").innerHTML = window.TRUYEN_TET.map(tim).map(the).join(""); }
    $("chuDe").innerHTML = CHU_DE().map(([c, b]) => `<button data-chude="${c}"><span>${bia(b)}</span>${c}</button>`).join("");
  }
  if (trang === "thu-vien") {
    const nhan = ["", ...CHU_DE().map(c => c[0]), ...(rieng.length ? ["Truyện nhà mình"] : [])];
    if (!nhan.includes(locChuDe)) locChuDe = "";
    $("locChuDe").innerHTML = nhan.map(c => `<button data-loc="${c}" aria-pressed="${c === locChuDe}">${c || "Tất cả"}</button>`).join("");
    const bo = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase(), q = bo($("timKiem").value.trim());
    const d = tatCa().filter(t => (!locChuDe || (t.chuDe || "Truyện nhà mình") === locChuDe) && (!$("locBai").value || HOC(t.id)?.[3] === $("locBai").value) && hopTuoi(t, +$("locTuoi").value) && (!$("locDai").value || doDai(t) === $("locDai").value) && (!q || bo(tenTruyen(t)).includes(q)));
    $("dsTruyen").innerHTML = d.map(the).join("") || '<p class="trong">Không có truyện nào khớp. Thử bỏ bớt một bộ lọc nhé.</p>';
  }
  if (trang === "yeu-thich") {
    const d = thich.map(tim).filter(Boolean);
    $("dsThich").innerHTML = d.map(the).join("") || '<p class="trong">Chưa có truyện yêu thích. Bấm hình trái tim trên bìa truyện để cất vào đây.</p>';
    $("ngheHet").hidden = !d.length;
  }
  if (trang === "cai-dat") veCaiDat();
}
function doiThich(id) { thich = thich.includes(id) ? thich.filter(x => x !== id) : [...thich, id]; luu("thich", thich); }

document.addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.trang) di(d.trang);
  else if (d.mo) moTruyen(tim(d.mo));
  else if (d.nghe) { batDau(); moTruyen(tim(d.nghe)); phat(); }
  else if (d.thich) { doiThich(d.thich); trang === "yeu-thich" ? veTrang() : b.setAttribute("aria-pressed", thich.includes(d.thich)); }
  else if (d.chude) { locChuDe = d.chude; di("thu-vien"); }
  else if (d.bai) { locChuDe = ""; gan("locBai", d.bai); di("thu-vien"); }
  else if (d.tuoi) { locChuDe = ""; gan("locBai", ""); gan("locTuoi", d.tuoi); di("thu-vien"); }
  else if (d.loc !== undefined) { locChuDe = d.loc; veTrang(); }
});
addEventListener("hashchange", () => { const h = location.hash.slice(1); if (TRANG.includes(h) && (h !== trang || S.t)) di(h); });
["timKiem", "locTuoi", "locDai", "locBai"].forEach(i => $(i).addEventListener("input", veTrang));
$("toiNay").onclick = () => { batDau(); moTruyen(ngauNhien([lay("cuoi", "")])); phat(); };
$("ngheHet").onclick = () => { batDau(); const d = thich.filter(tim); S.hang = d.slice(1); S.theoHang = true; moTruyen(tim(d[0])); phat(); };

function datDem() { const g = new Date().getHours(); document.documentElement.classList.toggle("dem", cd.dem === "bat" || (cd.dem === "auto" && (g >= 19 || g < 6))); }
setInterval(datDem, 60e3);

function hoi(cau, them, co) {
  $("hoiChu").textContent = cau; $("hoiThem").textContent = them; $("hoiCo").textContent = co;
  const d = $("dHoi"); d.returnValue = ""; d.showModal();
  return new Promise(ok => d.addEventListener("close", () => ok(d.returnValue === "co"), { once: true }));
}

/* ---------- Giọng đọc ---------- */
const TTS = window.speechSynthesis;
let giongs = [], cTTS = null;
// Giọng kể thu sẵn: mỗi truyện một tệp tiếng và mốc thời gian từng câu, xem giong/muc-luc.js
// GIONG_THU[truyện][giọng] = { v: phiên bản, d: số giây, het: lúc hết truyện, t: mốc từng câu }
const GIONG_KE = [["pv", "Phân vai, mỗi nhân vật một giọng"], ["qa", "Quỳnh Anh, cô kể chuyện"], ["nl", "Ngọc Linh, cô kể chuyện"], ["tm", "Thiện Minh, chú kể chuyện"]].map(([ma, ten]) => ({ ma, name: ten, voiceURI: "thu:" + ma, so: Object.values(window.GIONG_THU || {}).filter(x => x[ma]).length })).filter(g => g.so);
const coThu = GIONG_KE.length > 0;
const loa = new Audio(); loa.preload = "auto";
const dungThu = () => !coThu ? null : !cd.giong ? GIONG_KE[0] : GIONG_KE.find(g => g.voiceURI === cd.giong) || (cd.giong.startsWith("thu") ? GIONG_KE[0] : null);
// Truyện chưa thu bằng giọng đang chọn thì lấy giọng kể khác đã thu, còn hơn giọng máy
function banThu(id) { const g = dungThu(), b = g && window.GIONG_THU[id]; if (!b) return null; const ma = b[g.ma] ? g.ma : GIONG_KE.find(x => b[x.ma])?.ma; return ma ? { ...b[ma], ma } : null; }
function thuSan(t) { return XUA(t) ? banThu(t.id) : null; }
function nhip(toc) { return Math.min(1.4, Math.max(.7, toc / .85)); }
const tepThu = id => { const b = banThu(id); return b ? "giong/" + b.ma + "/" + id + ".mp3?v=" + b.v : ""; };
// Chỉ có ở bản mở trên claude.ai: giọng dự phòng khi máy không có giọng tiếng Việt
const CLAUDE = { name: "Giọng Claude", lang: "vi-VN", localService: false, voiceURI: "claude" };
window.claude?.use?.("tts").then(t => { cTTS = t; napGiong(); }).catch(() => {});
const tenGiong = v => (/ho[aà]i\s*my/i.test(v.name) ? "Hoài My, nữ" : /nam\s*minh/i.test(v.name) ? "Nam Minh, nam" : v.name.replace(/\s*[-(].*$/, "")) + (v.localService ? "" : " (cần Internet)");
// Giọng tự nhiên hoặc bản nâng cao lên trước
const diem = v => (/natural|enhanced|premium|nâng cao|cao cấp/i.test(v.name + v.voiceURI) ? 2 : 0) + (/ho[aà]i\s*my|linh/i.test(v.name) ? 1 : 0);
function napGiong() {
  giongs = (TTS?.getVoices() || []).filter(v => /^vi/i.test(v.lang)).sort((a, b) => diem(b) - diem(a));
  if (cTTS) giongs.push(CLAUDE);
  if (trang === "cai-dat" && !$("cai-dat").hidden) veGiong();
}
const giong = () => giongs.find(v => v.voiceURI === cd.giong) || giongs[0];   // giọng của máy, dùng cho truyện chưa có tiếng thu sẵn
TTS?.addEventListener?.("voiceschanged", napGiong); napGiong();
[400, 1500, 4000].forEach(t => setTimeout(napGiong, t));   // iPhone đôi khi không báo khi giọng đã sẵn sàng
const laApple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
const KHONG_GIONG = laApple
  ? "Máy chưa có giọng tiếng Việt. Vào Cài đặt của máy, phần Trợ năng, mục nội dung được đọc, rồi tải giọng Tiếng Việt."
  : "Trình duyệt này chưa có giọng tiếng Việt. Hãy mở bằng Microsoft Edge và bật mạng.";
function veGiong() {
  const ke = dungThu(), v = ke || giong(), o = $("cGiong"), p = $("ttGiong");
  o.replaceChildren(...[...GIONG_KE, ...giongs].map(g => new Option(g.ma ? g.name : tenGiong(g), g.voiceURI))); o.disabled = !v; if (v) o.value = v.voiceURI;
  $("taiGiong").hidden = !ke || !window.caches || location.protocol === "file:";
  if (ke) { p.classList.remove("canh"); p.textContent = ke.so >= Object.values(window.KHO_TRUYEN).filter(XUA).length ? "Đủ cả bộ truyện cổ tích đã thu bằng giọng này." : `Có ${ke.so} truyện đã thu bằng giọng này. Truyện chưa thu thì đọc bằng giọng của máy.`; return; }
  p.classList.toggle("canh", !v || (!v.localService && !navigator.onLine));
  p.textContent = !v ? KHONG_GIONG
    : v.localService ? "Giọng này nằm sẵn trên máy, đọc được cả khi không có mạng."
    : navigator.onLine ? "Giọng này cần Internet. Nội dung truyện và tên các con được gửi tới dịch vụ giọng đọc của trình duyệt để tạo tiếng." : "Giọng này cần Internet, mà máy đang không có mạng.";
}
["online", "offline"].forEach(x => addEventListener(x, () => trang === "cai-dat" && veGiong()));

let canhBao, loiNoi;   // giữ tham chiếu để trình duyệt không dọn mất câu đang đọc
function noi(cau, xong, hong) {
  const v = giong();
  if (v === CLAUDE) {
    const u = loiNoi = {}, sau = f => () => { if (u === loiNoi) f(); };
    cTTS.speak(cau, { rate: Math.max(.7, cd.toc) }).then(sau(xong), sau(() => hong("Giọng Claude chưa đọc được lúc này. Hãy thử lại sau ít phút, hoặc chọn giọng khác trong Cài đặt.")));
    return;
  }
  if (!TTS || (!v && TTS.getVoices().length)) return hong(KHONG_GIONG);
  const coMang = !v || !v.localService, hongMang = coMang ? "Giọng này cần Internet. Hãy kiểm tra mạng rồi bấm phát lại." : "Giọng đọc bị dừng. Hãy bấm phát lại.";
  // Câu không cất tiếng hoặc bị ngắt ngang thì tự đọc lại, tới lần thứ ba mới báo lỗi
  const doc = lan => {
    const u = loiNoi = new SpeechSynthesisUtterance(cau), con = () => u === loiNoi;
    const lai = m => { if (!con()) return; if (lan >= 3) { imLang(); return hong(m); } huyGiong(); loiNoi = u; hNoi = setTimeout(() => { if (con()) doc(lan + 1); }, 250); };
    const hen = ms => { clearTimeout(canhBao); canhBao = setTimeout(() => lai(hongMang), ms); };
    if (v) u.voice = v; u.lang = v ? v.lang : "vi-VN"; u.rate = cd.toc; u.volume = cd.am;
    u.onstart = () => { if (con()) hen(20000 + cau.length * 250); };
    u.onend = () => { if (con()) { clearTimeout(canhBao); xong(); } };
    u.onerror = e => { if (!con()) return; clearTimeout(canhBao); if (e.error === "not-allowed") { loiNoi = null; hong("Hãy bấm nút phát một lần nữa."); } else lai(hongMang); };
    hen(coMang ? 12000 : 4000);
    if (TTS.paused) TTS.resume();
    TTS.speak(u);
  };
  // iPhone nuốt mất câu nói ngay sau khi hủy câu trước, nên phải chờ một nhịp
  const cho = 150 - (performance.now() - lucHuy), moc = loiNoi = {};
  if (cho > 0) hNoi = setTimeout(() => { if (moc === loiNoi) doc(1); }, cho); else doc(1);
}
let hNoi, lucHuy = -1e9;
function huyGiong() { clearTimeout(canhBao); clearTimeout(hNoi); loiNoi = null; if (TTS && (TTS.speaking || TTS.pending)) { TTS.cancel(); lucHuy = performance.now(); } }
function imLang() { loa.pause(); huyGiong(); try { cTTS?.stop(); } catch {} }

/* ---------- Trang đọc ---------- */
const S = { t: null, dong: [], i: 0, chay: false, luot: 0, da: [], hang: [], theoHang: false, con: 0, han: 0, dungSau: false };
const bao = (s, loi) => { $("bao").textContent = s; $("bao").classList.toggle("loi", !!loi); };
function batDau() { S.da = []; S.hang = []; S.theoHang = false; S.con = cd.so - 1; }

function tachCau(doan) {
  // Cắt sau dấu kết câu (kèm ngoặc đóng) khi ngay sau đó là khoảng trắng
  return doan.replace(/([.!?…]+["”’»)]*)\s+/g, "$1\n").split("\n").filter(x => /[0-9a-zà-ỹđ]/i.test(x));
}
const chiaCau = t => [[(goiTen() && !thuSan(t) ? goiTen() + " ơi, tối nay" : "Tối nay") + " chúng mình cùng nghe truyện: " + tenTruyen(t) + "."],
  ...dienTen(t.noi).trim().split(/\n+/).map(s => tachCau(s.trim())).filter(d => d.length)];

const daVuot = () => S.t && S.i > 0;
function moTruyen(t) {
  if (S.chay) tamDung(true);
  S.hongTep = false; S.t = t; S.i = Math.max(0, viTri[t.id] || 0); S.dungSau = false; bao("");
  luu("cuoi", t.id);
  TRANG.forEach(x => { $(x).hidden = true; }); $("doc").hidden = $("may").hidden = false; document.body.classList.add("dangdoc");

  $("sua").hidden = $("xoa").hidden = !rieng.some(r => r.id === t.id);
  const d = dsTen(); $("vai").hidden = !(t.noi.includes("{be}") && d.length > 1);
  $("chonBe").replaceChildren(...d.map(x => new Option(x, x))); if (d.length) gan("chonBe", tenBe());
  veChu(); veGiongTruyen(t); veTim(); scrollTo(0, 0);
}
function veChu() {
  const t = S.t, vaiCua = window.CHOI.timVai(t); S.dong = [];
  $("gioiThieu").textContent = HOC(t.id)?.[0] || "";
  $("ten").textContent = tenTruyen(t);
  $("moTa").textContent = moTa(t) + (t.tuoi ? ", hợp với " + t.tuoi[0] + " đến " + t.tuoi[1] + " tuổi" : "") + (t.keLai ? ". Kể lại từ truyện xưa." : "");
  $("chu").replaceChildren(...chiaCau(t).map((d, so) => {
    // Lời thoại nằm trong khung riêng; một câu có thể gồm vài mảnh ở hai bên dấu ngoặc
    const goc = S.dong.length, hop = document.createElement("div"); hop.className = "doan";
    d.forEach((c, k) => S.dong.push({ c, ss: [], d: so, cuoi: k === d.length - 1 }));
    window.CHOI.chiaLoi(d, vaiCua).forEach(({ loai, vai, mieng }) => {
      const p = document.createElement("p");
      if (loai === "noi") {
        const b = document.createElement("div"); b.className = "thoai"; const m = document.createElement("div");
        if (vai) { b.innerHTML = `<i>${window.CHOI.mat(vai)}</i>`; const ten = document.createElement("small"); ten.textContent = vai.x[0].toUpperCase() + vai.x.slice(1); m.append(ten); }
        m.append(p); b.append(m); hop.append(b);
      } else hop.append(p);
      mieng.forEach(([k, chu]) => { const s = document.createElement("span"), n = goc + k; s.textContent = chu.trim(); s.onclick = () => { nhayToi(n); if (!S.chay) phat(); }; S.dong[n].ss.push(s); p.append(s, " "); });
    });
    return hop;
  }));
  S.dong.forEach(d => { d.s = d.ss[0]; });
  window.CHOI.sauTruyen($("sau"), t, K);
  S.i = Math.min(S.i, S.dong.length - 1); window.SanKhau.mo($("bia"), t, S.dong, tenBe());
  // Tranh bìa phủ lên cảnh động, câu giới thiệu đọc xong thì mở ra
  if (coTranh(t.id)) { const m = new Image(); m.className = "mau phu"; m.alt = ""; m.onerror = () => m.remove(); m.src = tepTranh(t.id); $("bia").append(m); }
  $("cho").max = S.dong.length - 1; hien();
}
const veTim = () => { const c = thich.includes(S.t.id); $("thich").textContent = c ? "Bỏ yêu thích" : "Yêu thích"; $("thich").setAttribute("aria-pressed", c); };
const HINH = { phat: '<svg class="ic" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>', dung: '<svg class="ic" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke-width="4"/></svg>' };
function hien() {
  $("phat").innerHTML = S.chay ? HINH.dung : HINH.phat;
  $("phat").setAttribute("aria-label", S.chay ? "Tạm dừng" : daVuot() ? "Nghe tiếp" : "Phát");
  $("chu").classList.toggle("dang", S.chay);
  S.dong.forEach((d, k) => d.ss.forEach(s => s.classList.toggle("nay", k === S.i)));
  gan("cho", S.i); $("bia").classList.toggle("vao", S.i > 0); window.SanKhau.toi(S.i); window.SanKhau.chay(S.chay);
}
function nhoViTri() { if (S.t) { viTri[S.t.id] = S.i; luu("vitri", viTri); } }
let tuCuon = 0; ["wheel", "touchmove"].forEach(x => addEventListener(x, () => { tuCuon = Date.now(); }, { passive: true }));

function phat() {
  S.chay = true; S.dungSau = false; bao("");
  if (!S.han && cd.hen) S.han = Date.now() + cd.hen * 60e3;
  datNhac(); giuManHinh(); henToi(); docCau();
}
// Giữ câu đang đọc ở giữa khoảng trống giữa tranh và bảng nút
function cuonToi(s) {
  const r = s.getBoundingClientRect(), tren = cd.xem ? $("bia").getBoundingClientRect().height : 0, duoi = $("may").offsetTop;
  scrollBy({ top: r.top + r.height / 2 - (tren + duoi) / 2, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
}
function docCau() {
  imLang(); S.ket = false; const luot = ++S.luot;
  if (S.i >= S.dong.length) return hetTruyen();
  hien(); nhoViTri();
  const d = S.dong[S.i];
  if (Date.now() - tuCuon > 5000) cuonToi(d.s);
  if (coTep()) return phatThu();
  noi(d.c, () => {
    if (luot !== S.luot) return;
    S.i++; if (S.i < S.dong.length) nhoViTri();
    if (S.dungSau) { S.i = Math.min(S.i, S.dong.length - 1); return dung(); }
    setTimeout(() => { if (luot === S.luot) docCau(); }, d.cuoi ? 550 : 60);
  }, m => { if (luot === S.luot) { dung(); bao(m, true); } });
}
// Phát tệp thu sẵn liền một mạch, câu đang sáng chạy theo mốc thời gian
const coTep = () => { const g = S.t && thuSan(S.t); return g && g.t.length === S.dong.length && !S.hongTep ? g : null; };
function phatThu() {
  const g = coTep(), url = tepThu(S.t.id), luot = S.luot, den = () => { if (Math.abs(loa.currentTime - g.t[S.i]) > .05) loa.currentTime = g.t[S.i]; };
  if (loa.dataset.id !== url) { loa.dataset.id = url; loa.src = url; }
  loa.volume = cd.am; loa.defaultPlaybackRate = loa.playbackRate = nhip(cd.toc);
  loa.readyState ? den() : loa.addEventListener("loadedmetadata", () => { if (luot === S.luot) den(); }, { once: true });
  loa.play().then(() => catGiong([S.t.id])).catch(e => {
    if (luot !== S.luot || e.name === "AbortError") return;
    if (e.name === "NotAllowedError") { dung(); return bao("Hãy bấm nút phát một lần nữa.", true); }
    // Không lấy được tệp tiếng (mất mạng mà chưa tải): đọc tiếp bằng giọng của máy
    loa.dataset.id = ""; S.hongTep = true; docCau();
  });
  if ("mediaSession" in navigator) { try { navigator.mediaSession.metadata = new MediaMetadata({ title: tenTruyen(S.t), artist: "Truyện kể đêm", artwork: [coTranh(S.t.id) ? { src: tepTranh(S.t.id), sizes: "920x690", type: "image/jpeg" } : { src: "icon-512.png", sizes: "512x512", type: "image/png" }] }); navigator.mediaSession.setActionHandler("play", () => { if (!S.chay) phat(); }); navigator.mediaSession.setActionHandler("pause", () => { if (S.chay) dung(); }); } catch {} }
}
loa.addEventListener("timeupdate", () => {
  const g = S.chay && !loa.paused && !loa.seeking && coTep(); if (!g || loa.dataset.id !== tepThu(S.t.id) || S.ket) return;
  const x = loa.currentTime + .05; let i = S.i; while (i < g.t.length && (i + 1 < g.t.length ? g.t[i + 1] : g.het) <= x) i++;
  if (i === S.i) return;
  if (S.dungSau) { S.i = Math.min(i, S.dong.length - 1); nhoViTri(); return dung(); }
  S.i = i; if (i >= S.dong.length) return hetTruyen();
  nhoViTri(); hien(); if (Date.now() - tuCuon > 5000) cuonToi(S.dong[i].s);
});
// Cất tệp tiếng vào máy để lần sau nghe không cần mạng
async function catGiong(ds, moi) {
  if (!window.caches || location.protocol === "file:") return;
  const kho = await caches.open("giong-tkd"); let n = 0;
  for (const id of ds) { const u = tepThu(id); if (!await kho.match(u)) { for (const r of await kho.keys()) if (r.url.includes(u.split("?")[0])) await kho.delete(r); await kho.add(u); } moi?.(++n); }
}
$("taiGiong").onclick = async () => {
  const b = $("taiGiong"), ds = Object.keys(window.GIONG_THU).filter(id => window.GIONG_THU[id][dungThu().ma]), chu = b.textContent; b.disabled = true;
  try { await catGiong(ds, n => { b.textContent = "Đang tải " + n + " trên " + ds.length + " truyện"; }); b.textContent = "Đã tải đủ giọng kể về máy"; navigator.storage?.persist?.().catch(() => {}); }
  catch { b.textContent = chu; $("ttGiong").textContent = "Chưa tải xong. Hãy kiểm tra mạng và chỗ trống trên máy rồi bấm tải lại, phần đã tải vẫn còn."; }
  b.disabled = false;
};
function tamDung(giuNhac) { S.chay = S.ket = false; S.luot++; imLang(); sangLai(); clearTimeout(hTat); thaManHinh(); if (!giuNhac) tatNhac(1.5); if (S.t) hien(); }
function dung() { tamDung(); S.han = 0; }
function hetTruyen() {
  const id = S.t.id; delete viTri[id]; luu("vitri", viTri); daNghe[id] = Date.now(); luu("danghe", daNghe); S.da.push(id);
  const tep = coTep() && !loa.paused; S.i = 0;
  let ke = null;
  if (S.theoHang) ke = tim(S.hang.shift()); else if (S.con > 0) { S.con--; ke = ngauNhien(S.da); }
  if (ke) { moTruyen(ke); return phat(); }
  const luot = ++S.luot; bao("Chúc cả nhà ngủ ngon.");
  const xong = () => { if (luot === S.luot) { S.chay = false; thaManHinh(); clearTimeout(hTat); hien(); if (!S.han) tatNhac(60); } };
  // Lời chúc ngủ ngon nằm sẵn ở cuối tệp thu
  if (tep) { S.ket = true; loa.onended = () => { S.ket = false; loa.onended = null; xong(); }; return; }
  // Có hẹn giờ thì nhạc nền chạy tiếp tới giờ hẹn, không thì nhỏ dần trong một phút
  noi("Truyện đến đây là hết rồi. Chúc " + (goiTen() || "các con") + " ngủ ngon.", xong, xong);
}
function nhayToi(n) { S.i = Math.min(S.dong.length - 1, Math.max(0, n)); nhoViTri(); S.chay ? docCau() : hien(); }

setInterval(() => {
  if (!S.han) return;
  const con = S.han - Date.now();
  if (con > 0) { if (S.chay && !$("bao").classList.contains("loi")) bao("Tự dừng sau " + Math.ceil(con / 60e3) + " phút"); return; }
  S.han = 0; tatNhac(15); if (S.chay) S.dungSau = true;   // đọc nốt câu đang dở rồi dừng
}, 1000);

$("phat").onclick = () => { if (S.chay) dung(); else { if (!S.da.length && !S.theoHang) S.con = cd.so - 1; phat(); } };
$("lai").onclick = () => { nhayToi(0); scrollTo({ top: 0 }); if (!S.chay) phat(); };
$("lui").onclick = () => nhayToi(S.i - 1);
$("toiN").onclick = () => nhayToi(S.i + 1);
$("keTiep").onclick = () => { const c = S.chay; moTruyen((S.theoHang && tim(S.hang.shift())) || ngauNhien([...S.da, S.t.id])); if (c) phat(); };
$("cho").onchange = e => nhayToi(+e.target.value);
$("ve").onclick = () => di(trang);
$("thich").onclick = () => { doiThich(S.t.id); veTim(); };
$("chonBe").onchange = e => { cd.be = e.target.value; luuCd(); veChu(); if (S.chay) docCau(); };
$("hen").onchange = e => { cd.hen = +e.target.value; luuCd(); S.dungSau = false; S.han = S.chay && cd.hen ? Date.now() + cd.hen * 60e3 : 0; bao(""); };
$("nhac").onchange = e => { cd.nhac = e.target.value; luuCd(); if (S.chay) datNhac(); };
$("lien").onchange = e => { cd.so = +e.target.value; luuCd(); S.con = cd.so - 1; };
addEventListener("keydown", e => {
  if (!S.t || document.querySelector("dialog[open]") || /SELECT|INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) return;
  if (e.key === " ") { e.preventDefault(); $("phat").click(); }
  if (e.key === "ArrowLeft") nhayToi(S.i - 1);
  if (e.key === "ArrowRight") nhayToi(S.i + 1);
});
// iPhone ngắt giọng khi khóa máy: mở lại thì đọc tiếp từ câu đang dở
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !S.chay) return;
  giuManHinh(); ac?.resume();
  setTimeout(() => { if (S.chay && !S.ket && (coTep() ? loa.paused : giong() !== CLAUDE && !TTS?.speaking)) docCau(); }, 900);
});
addEventListener("pagehide", imLang);

/* ---------- Nhạc nền ---------- */
let ac, nhac = null, tepNhac = null;
const muc = () => Math.max(.0001, cd.amNen * .5);
function datNhac() {
  if (nhac && nhac.kieu === cd.nhac) return;
  tatNhac(1);
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!cd.nhac || !AC) return;
  ac ||= new AC(); ac.resume();
  const g = ac.createGain(), k = cd.nhac, n = { kieu: k, g, bo: [] };
  g.connect(ac.destination); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(muc(), ac.currentTime + 3);
  if (k === "tep") {
    if (!tepNhac) return;
    const a = new Audio(URL.createObjectURL(tepNhac)); a.loop = true; ac.createMediaElementSource(a).connect(g);
    a.play().catch(() => bao("Không phát được tệp nhạc này.", true)); n.bo.push(() => { a.pause(); URL.revokeObjectURL(a.src); });
  } else if (k === "ru") {
    // Hộp nhạc: thang năm âm, đi từng bậc nhỏ
    const f = [261.6, 293.7, 329.6, 392, 440, 523.3, 587.3, 659.3]; let b = 4;
    const h = setInterval(() => {
      if (Math.random() < .2) return;
      b = Math.min(7, Math.max(0, b + [-2, -1, -1, 1, 1, 2][Math.random() * 6 | 0]));
      const t = ac.currentTime;
      [[1, .22], [2, .07], [4, .02]].forEach(([x, a]) => {
        const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f[b] * x;
        e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(a, t + .02); e.gain.exponentialRampToValueAtTime(.0001, t + 2.6);
        o.connect(e); e.connect(g); o.start(t); o.stop(t + 2.7);
      });
    }, 950);
    n.bo.push(() => clearInterval(h));
  } else {
    const mua = k === "mua", R = ac.sampleRate, dai = R * 6, buf = ac.createBuffer(1, dai, R), x = buf.getChannelData(0); let l = 0;
    for (let i = 0; i < dai; i++) { const w = Math.random() * 2 - 1; l = (l + .02 * w) / 1.02; x[i] = mua ? w * .25 + l * 1.5 : l * 3.5; }
    // Hòa đoạn cuối vào đoạn đầu để vòng lặp không bị khựng
    const m = R / 2 | 0; for (let i = 0; i < m; i++) x[dai - m + i] = x[dai - m + i] * (1 - i / m) + x[i] * (i / m);
    const s = ac.createBufferSource(), loc = ac.createBiquadFilter(), v = ac.createGain();
    s.buffer = buf; s.loop = true; s.loopStart = .5; s.loopEnd = 6; loc.type = "lowpass"; loc.frequency.value = mua ? 3200 : 750;
    s.connect(loc); loc.connect(v); v.connect(g); s.start(); n.bo.push(() => s.stop());
    if (!mua) { v.gain.value = .6; const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = .1; e.gain.value = .4; o.connect(e); e.connect(v.gain); o.start(); n.bo.push(() => o.stop()); }
  }
  nhac = n;
}
function tatNhac(giay) {
  const n = nhac; if (!n) return; nhac = null;
  const t = ac.currentTime, g = n.g.gain, v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + giay);
  setTimeout(() => { n.bo.forEach(f => f()); n.g.disconnect(); }, giay * 1000 + 200);
}
function veTep() {
  const o = $("nhac"), cu = o.querySelector('[value="tep"]');
  if (tepNhac && !cu) o.add(new Option("Nhạc nhà mình", "tep")); if (!tepNhac && cu) cu.remove();
  if (!tepNhac && cd.nhac === "tep") cd.nhac = "";
  gan("nhac", cd.nhac);
  $("tenTep").textContent = tepNhac ? "Đang có: " + (cd.tenTep || "tệp nhạc") + ". Chọn “Nhạc nhà mình” ở màn hình nghe." : "Chọn một bản nhạc êm không lời, ví dụ tệp MP3. Tệp chỉ lưu trên máy này.";
  $("cBoTep").hidden = !tepNhac;
}
$("cTep").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try { await db("readwrite", s => s.put(f, "nhac")); } catch { $("tenTep").textContent = "Máy không đủ chỗ để lưu tệp này."; return; }
  tepNhac = f; cd.tenTep = f.name; cd.nhac = "tep"; luuCd(); e.target.value = ""; veTep();
};
$("cBoTep").onclick = async () => { if (!await hoi("Bỏ tệp nhạc này?", "Tệp gốc trên máy không bị ảnh hưởng.", "Bỏ tệp")) return; try { await db("readwrite", s => s.delete("nhac")); } catch {} tepNhac = null; cd.tenTep = ""; veTep(); luuCd(); };

/* ---------- Màn hình ---------- */
let hTat, khoa;
function henToi() { clearTimeout(hTat); if (!cd.xem) hTat = setTimeout(() => { if (S.chay && !document.querySelector("dialog[open]")) $("toi").classList.add("bat"); }, 20000); }
function sangLai() { $("toi").classList.remove("bat"); }
["pointerdown", "pointermove", "keydown"].forEach(x => addEventListener(x, ev => {
  if (x === "pointermove" && Math.abs(ev.movementX) + Math.abs(ev.movementY) < 4) return;
  sangLai(); if (S.chay) henToi();
}));
async function giuManHinh() { try { if (!khoa || khoa.released) khoa = await navigator.wakeLock.request("screen"); if (!S.chay) thaManHinh(); } catch {} }
function thaManHinh() { khoa?.release().catch(() => {}); khoa = null; }

/* ---------- Cài đặt ---------- */
const chuToc = () => { $("cTocChu").textContent = cd.toc < .75 ? "rất chậm" : cd.toc < .97 ? "chậm rãi" : cd.toc <= 1.05 ? "bình thường" : "nhanh"; };
function veCaiDat() { gan("cTen", cd.ten); gan("cTuoi", cd.tuoi); gan("cToc", cd.toc); gan("cAm", cd.am); gan("cDem", cd.dem); gan("cSangTac", cd.sangTac ? "1" : ""); gan("cAmNen", cd.amNen); chuToc(); veGiong(); veTep(); }
const nghe = (id, k, f = x => x, sau) => $(id).addEventListener("input", e => { cd[k] = f(e.target.value); luuCd(); sau?.(); });
nghe("cTen", "ten"); nghe("cTuoi", "tuoi", Number); nghe("cGiong", "giong", x => x, veGiong); nghe("cToc", "toc", Number, chuToc); nghe("cAm", "am", Number); nghe("cDem", "dem", x => x, datDem); nghe("cSangTac", "sangTac", x => x === "1"); nghe("cAmNen", "amNen", Number);
function veXem() { document.body.classList.toggle("chinghe", !cd.xem); document.querySelectorAll("[data-xem]").forEach(b => b.setAttribute("aria-pressed", (b.dataset.xem === "1") === cd.xem)); }
document.querySelectorAll("[data-xem]").forEach(b => { b.onclick = () => { cd.xem = b.dataset.xem === "1"; luuCd(); veXem(); sangLai(); if (S.chay) henToi(); }; }); veXem();
$("cThu").onclick = () => { imLang(); $("cThu").textContent = "Đang đọc thử"; const x = () => { $("cThu").textContent = "Nghe thử giọng này"; }; if (dungThu()) { const ma = dungThu().ma, id = window.GIONG_THU["ct-tam-cam"]?.[ma] ? "ct-tam-cam" : Object.keys(window.GIONG_THU).find(i => window.GIONG_THU[i][ma]), g = banThu(id), u = tepThu(id); loa.dataset.id = u; loa.src = u; loa.volume = cd.am; loa.defaultPlaybackRate = loa.playbackRate = nhip(cd.toc); loa.play().catch(() => { $("ttGiong").textContent = "Chưa lấy được tệp tiếng. Hãy kiểm tra mạng."; }); clearTimeout(S.thu); S.thu = setTimeout(() => { if (!S.t && loa.dataset.id === u) loa.pause(); x(); }, Math.min(12, g.t[3] || 12) * 1000 / nhip(cd.toc)); return; } noi("Chào " + (goiTen() || "các con") + ". Tối nay chúng mình nghe truyện gì nhỉ?", x, m => { x(); $("ttGiong").textContent = m; $("ttGiong").classList.add("canh"); }); };

/* ---------- Truyện nhà mình ---------- */
let dangSua = null;
function moThem(t) { const nh = t || lay("nhap", {}); dangSua = t; $("tTieu").textContent = t ? "Sửa truyện" : "Thêm truyện"; gan("tTen", nh.ten || ""); gan("tNoi", nh.noi || ""); $("dThem").showModal(); }
$("them").onclick = () => moThem(null);
$("sua").onclick = () => { dung(); moThem(rieng.find(r => r.id === S.t.id)); };
$("tHuy").onclick = () => { if (!dangSua) luu("nhap", {}); $("dThem").close(); };
["tTen", "tNoi"].forEach(i => $(i).addEventListener("input", () => { if (!dangSua) luu("nhap", { ten: $("tTen").value, noi: $("tNoi").value }); }));
$("tChen").onclick = () => { const o = $("tNoi"); o.setRangeText("{be}", o.selectionStart, o.selectionEnd, "end"); o.focus(); o.dispatchEvent(new Event("input")); };
$("fThem").onsubmit = e => {
  e.preventDefault();
  const ten = $("tTen").value.trim(), noiD = $("tNoi").value.trim(); if (!ten || !noiD) return;
  const t = { id: dangSua?.id || "rieng-" + Date.now(), ten, noi: noiD };
  const moi = dangSua ? rieng.map(r => r.id === t.id ? t : r) : [t, ...rieng];
  if (!luu("rieng", moi)) { $("tTieu").textContent = "Máy đã hết chỗ lưu, chưa cất được truyện"; return; }
  rieng = moi; if (dangSua) { delete viTri[t.id]; luu("vitri", viTri); } else luu("nhap", {});
  $("dThem").close(); if (dangSua) moTruyen(t); else { locChuDe = "Truyện nhà mình"; ["timKiem", "locDai", "locBai"].forEach(i => gan(i, "")); gan("locTuoi", 0); veTrang(); }
};
$("xoa").onclick = async () => {
  const id = S.t.id; dung();
  if (!await hoi("Xóa truyện “" + tenTruyen(S.t) + "”?", "Xóa rồi thì không lấy lại được.", "Xóa truyện")) return;
  rieng = rieng.filter(r => r.id !== id); luu("rieng", rieng); thich = thich.filter(x => x !== id); luu("thich", thich); delete viTri[id]; luu("vitri", viTri); di(trang);
};

/* ---------- Đổi giọng kể ngay ở trang truyện ---------- */
function veGiongTruyen(t) {
  const b = window.GIONG_THU?.[t.id], co = XUA(t) && b ? GIONG_KE.filter(g => b[g.ma]) : [], o = $("giongTruyen");
  $("oGiong").hidden = co.length < 2; if (co.length < 2) return;   // chỉ có một giọng thì khỏi chọn, đổi sang giọng máy trong Cài đặt
  o.replaceChildren(...co.map(g => new Option(g.name, g.voiceURI)), ...(giong() ? [new Option("Giọng của máy", "may")] : []));
  o.value = dungThu() ? "thu:" + banThu(t.id).ma : "may";
}
$("giongTruyen").onchange = () => {
  const dangKe = S.chay, i = S.i; if (dangKe) dung(); else imLang();
  cd.giong = $("giongTruyen").value === "may" ? giong().voiceURI : $("giongTruyen").value; luuCd(); S.hongTep = false;
  veChu(); S.i = Math.min(i, S.dong.length - 1); hien(); if (dangKe) phat();
};

/* ---------- Cỡ chữ, sáng tối ---------- */
const veCo = () => { document.documentElement.style.setProperty("--co", [18, 22, 26, 31][cd.co] + "px"); $("coNho").disabled = cd.co <= 0; $("coTo").disabled = cd.co >= 3; };
$("coNho").onclick = () => { cd.co = Math.max(0, cd.co - 1); luuCd(); veCo(); };
$("coTo").onclick = () => { cd.co = Math.min(3, cd.co + 1); luuCd(); veCo(); };
$("sangToi").onclick = () => { cd.dem = document.documentElement.classList.contains("dem") ? "tat" : "bat"; luuCd(); datDem(); };

/* ---------- Khởi động ---------- */
const K = { an, bia, hinh, the, tim, tatCa, tenTruyen, lay, luu, daNghe, noi, imLang, di, dung: () => { if (S.chay) dung(); else imLang(); } };
$("locBai").append(...window.BAI_HOC.map(([k, a]) => new Option(a, k))); veCo();
$("tranh").innerHTML = window.veTranhChinh();
gan("hen", cd.hen); gan("nhac", cd.nhac === "tep" ? "" : cd.nhac); gan("lien", cd.so);
di(location.hash.slice(1));
db("readonly", s => s.get("nhac")).then(f => { tepNhac = f || null; veTep(); }).catch(veTep);
}
