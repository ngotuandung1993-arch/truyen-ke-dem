// Tranh động: đọc tới câu nào thì cảnh, nhân vật và cử chỉ đổi theo câu đó.
// Máy tự nhận ra con vật, đồ vật, nơi chốn và hành động từ chữ trong truyện, nên truyện nhà mình thêm vào cũng có tranh.
"use strict";
(() => {
const { V, CANH } = window.VE;
V.bosua = o => V.thu({ m: "#f3ece6", tai: "sung", b: "#f2c9c9", ...o });
V.be2 = o => V.be({ ao: "#b9a9f0", toc: "#5a3d2b", ...o });
V.bac = o => V.bo({ ao: "#e0905a", toc: "#5a4a55", ...o });
V.co = o => V.me({ ao: "#6fb89a", toc: "#2f2a3f", ...o });

/* ---------- Chiều cao trong khung 400 x 240 ---------- */
const DAT = { gau: 130, tho: 122, soc: 118, cao: 122, nhim: 108, chuot: 86, meo: 114, cho: 112, cu: 116, huou: 138, voi: 145, heo: 114, khi: 116, sutu: 138, ho: 130, truc: 132, de: 126, trau: 140, bosua: 140, chon: 112,
  be: 112, be2: 108, me: 134, co: 132, bo: 138, bac: 136, ba: 124, ong_: 128, congchua: 130, khonglo: 178, vit: 74, ga: 92, canhcut: 104, cuu: 78, caoco: 168, lacda: 104, tete: 62, casau: 72, khunglong: 118, rong: 126, rua: 64, ech: 74, oc: 48, sau: 46, kien: 32, tacke: 56, nguoituyet: 130, robot: 134, londat: 76, rang: 88, nhen: 42 };
const BAY = { chim: 46, buom: 44, ong: 42, domdom: 62, doi_: 60, may: 62 };
const NUOC = { ca: 42, cavoi: 104, bachtuoc: 112, cangua: 86, tienca: 136 };
const TROI = { trang: 76, mattroi: 78, sao: 62, saochoi: 74, cauvong: 130, khinhkhi: 128, tenlua: 124, hanhtinh: 60 };
const VAT = { cay: 128, thong: 120, tre: 170, nha: 100, haidang: 170, hang: 118, denduong: 130, thang: 150, tau: 96, giuongtang: 124, ghe: 104, guong: 110, o: 112, gieng: 104, hopthu: 100, banhtron: 44, bido: 44, tao: 40, carot: 48, trung: 60, goi: 44, sach: 44, hatde: 30, giot: 44, loa: 40, sao_: 52, tat: 74, giay: 52, hai: 66, xe: 68, cau: 54, la: 24, dauchan: 44, chuoi: 52, sen: 46, chongchong: 86 };
Object.assign(DAT, { chang: 136, nang: 130, vua: 146, quan: 138, ongbut: 142, ngua: 140, sodua: 62, ran: 76, quy: 118, cua: 48, cong: 118 });
Object.assign(BAY, { rongviet: 104, phuong: 92, daibang: 82 });
Object.assign(VAT, { boctrung: 74, banhchung: 56, duahau: 62, guom: 112, thuyennan: 72, dannguyet: 86, nhatranh: 108, giaytheu: 46, cayda: 176, caykhe: 164, caucao: 176, hondaa: 60, choi: 112, coi: 80, khoai: 60, dua: 74, lua: 78, riu: 80, cungten: 92, thi: 60, ngoc: 60, quat: 80, mam: 96, caydao: 160, denkeoquan: 112, quabau: 92, lo: 62, trungrong: 96 });
// Truyện cổ tích ghi sẵn vai: tên trong truyện -> hình. Mã vai bắt đầu bằng "v_".
const vaiCua = k => T?.vai?.[k], L = k => vaiCua(k)?.[0] || k;
const cao = k => { const v = vaiCua(k), x = L(k); return v && x in TROI ? 104 : (DAT[x] || BAY[x] || NUOC[x] || TROI[x] || VAT[x] || 78) * (v?.[1].nho ? .6 : 1); };
const song = k => { const v = vaiCua(k), x = L(k); return x in DAT || x in BAY || x in NUOC || !!v && (x in TROI || !!v[1].song); };
const bayCao = k => L(k) in BAY || !!vaiCua(k) && L(k) in TROI;

/* ---------- Từ điển ---------- */
const TU = new Map();
const them = (nhan, s) => s.split("|").forEach(x => TU.set(x, nhan));
Object.entries({
  gau: "gấu", tho: "thỏ", soc: "sóc", cao: "cáo", nhim: "nhím", chuot: "chuột|chuột chũi", meo: "mèo", cho: "chó|cún|chó con", cu: "cú|cú mèo", huou: "hươu|nai", caoco: "hươu cao cổ", voi: "voi", heo: "heo|lợn|lợn rừng", khi: "khỉ", sutu: "sư tử", ho: "hổ|con hổ|cọp", truc: "gấu trúc", de: "dê", trau: "trâu|tê giác", bosua: "bò sữa|con bò|bò vàng", chon: "chồn|lửng",
  vit: "vịt|ngan|ngỗng", ga: "gà|gà trống|gà mái", canhcut: "cánh cụt", cuu: "cừu", lacda: "lạc đà", tete: "tê tê", casau: "cá sấu", khunglong: "khủng long", rong: "rồng|con rồng", rua: "rùa", ech: "ếch|cóc", oc: "ốc sên|ốc|con ốc", sau: "sâu|sâu xanh|sâu đo|con sâu", kien: "kiến|con kiến", tacke: "tắc kè", nguoituyet: "người tuyết", robot: "rô bốt", londat: "lợn đất|con lợn đất", nhen: "nhện",
  chim: "chim|sẻ|chim sẻ|cò|vẹt|sáo đen|chích chòe|bồ câu|họa mi", buom: "bướm|chuồn chuồn", ong: "ong|ong mật", domdom: "đom đóm", doi_: "dơi", may: "đám mây|áng mây", ca: "cá|đàn cá|con cá", cavoi: "cá voi", bachtuoc: "bạch tuộc|mực|bác mực", cangua: "cá ngựa", tienca: "tiên cá", congchua: "công chúa|hoàng hậu|nàng tiên|bà tiên", khonglo: "khổng lồ|người khổng lồ",
  trang: "trăng|mặt trăng|ánh trăng|ông trăng", mattroi: "mặt trời|ông mặt trời", sao: "ngôi sao|những vì sao|vì sao sáng", saochoi: "sao chổi", cauvong: "cầu vồng", khinhkhi: "khinh khí cầu|quả bóng vải", tenlua: "tên lửa|con tàu vũ trụ|phi thuyền", hanhtinh: "hành tinh",
  hoa: "bông hoa|hoa|đóa hoa", cay: "cái cây|gốc cây|ngọn cây|cây xoài|cây táo|cây ổi|cây khế|cây sồi|cây đa|cây bàng|cây gạo|cây to|cành cây", thong: "cây thông|rừng thông", tre: "rừng tre|cây tre|khóm tre", nha: "ngôi nhà|mái nhà|túp lều", banhtron: "chiếc bánh|cái bánh|bánh mì|bánh", noi: "nồi|nồi cháo|nồi canh", trung: "quả trứng|trứng", tao: "quả táo", carot: "cà rốt", bido: "súp|bí đỏ|bát cháo", chuoi: "chuối|nải chuối", hatde: "hạt dẻ", thuyen: "con thuyền|chiếc thuyền|thuyền giấy", nen: "ngọn nến|nến|bếp lửa|đống lửa", denngu: "đèn ngủ", denduong: "ngọn đèn|đèn đường", o: "chiếc ô|cái ô|che ô", sach: "quyển sách|cuốn sách|trang sách|quyển sổ", goi: "chiếc gối|cái gối", trong: "chiếc trống|cái trống|tiếng trống", dan: "cây đàn|tiếng đàn|phím đàn", sao_: "tiếng sáo|cây sáo|thổi sáo", guong: "chiếc gương|gương", gieng: "giếng|chiếc giếng|cái giếng", hopthu: "hộp thư", hop: "chiếc hộp|cái hộp", bongbong: "bong bóng", chongchong: "chong chóng", xe: "xe đạp", tau: "tàu hỏa|đoàn tàu|chuyến tàu|xe lửa", cau: "cây cầu|chiếc cầu", kinh: "kính lúp", chai: "chiếc chai|cái chai", bando: "bản đồ", ghe: "chiếc ghế|ghế mây", gheda: "ghế đá", tat: "chiếc tất|đôi tất", giay: "đôi giày|chiếc giày|dây giày", chau: "chậu cây|cái chậu|mầm cây", mam: "hạt giống|hạt đậu|hạt mầm", chuong: "quả chuông|chuông gió|tiếng chuông", haidang: "hải đăng", hang: "cái hang|chiếc hang|trong hang", luoi: "tấm lưới|mạng nhện", rang: "chiếc răng", banchai: "bàn chải", dauchan: "dấu chân", dienthoai: "điện thoại", giot: "giọt nước|giọt sương", taungam: "tàu ngầm", butmau: "bút màu|hộp bút",
  "@me": "mẹ", "@bo": "bố", "@ba": "bà|bà ngoại|bà nội|bà cụ|bà lão", "@ong": "ông|ông nội|ông ngoại|ông cụ|ông lão|cụ già|nhà vua|vua|ông vua", "@em": "em bé|bé út", "@co": "cô giáo|cô y tá", "@co2": "cô", "@bac": "bác", "@gai": "cô bé", "@trai": "cậu bé|chú bé|cậu", "@tre": "bạn nhỏ|bọn trẻ|trẻ con|em nhỏ|lũ trẻ"
}).forEach(([k, s]) => them(k, s));
// Cụm dễ nhầm: trông giống tên con vật nhưng không phải
them(null, "chia sẻ|huýt sáo|gà gáy|chân gà|cá khô|ông trời|bà con|kiến thức|ý kiến|lưng rùa|mắt cá|tai thỏ|ở trong nhà|cầu thang|bơ vơ|tóc bạc|xấu hổ|bánh xe|bánh lái|bánh phụ|pháo hoa|hoa tiêu|vải hoa|khăn hoa|vỏ ốc|ốc đảo|bọ rùa|mai rùa|đá rùa|chăn trâu|lưng trâu|mật ong|sáp ong|tổ ong|tổ kiến|tổ chim|lá chuối|cây chuối|đếm cừu|bắt sâu|bắt ốc|đi sâu|ăn sâu|thật sâu|sâu hơn|sâu thẳm|biển sâu|nước sâu|hít sâu|thở sâu|dưới sâu|từ sâu|xuống sâu|sâu nhất|và sâu|in sâu|gương mặt|làm gương|mài mực|chút mực|có mực|thịt gà|ăn cá|câu cá|bánh cá|chân ngan|sách voi|vỏ trứng|mùi trứng|trứng rán|cô đơn|cô độc|bạn sao|đánh vần|chân sáo|đánh trứng|đánh thức|hươu cao cổ đồ chơi|bà con");
TU.set("cá heo", "cavoi");

// Đồ vật và nơi chốn chỉ dùng cho truyện xưa
const TU_XUA = new Map(TU), DOI_XUA = { trung: "boctrung", thuyen: "thuyennan", dan: "dannguyet", nha: "nhatranh", banhtron: "banhchung", giay: "giaytheu", rong: "rongviet", congchua: "nang" };
["sâu", "mực", "mưc", "khổng lồ", "người khổng lồ", "ngọn đèn", "gương", "sẻ"].forEach(x => TU_XUA.delete(x));
TU_XUA.forEach((v, k) => { if (DOI_XUA[v]) TU_XUA.set(k, DOI_XUA[v]); });
Object.entries({ ngua: "ngựa|con ngựa|ngựa sắt", ran: "rắn|con rắn", cua: "cua|con cua", duahau: "dưa|quả dưa|dưa hấu|miếng dưa", guom: "gươm|thanh gươm|lưỡi gươm|gươm thần|chuôi gươm", banhchung: "bánh chưng|bánh giầy", caykhe: "cây khế|khế|gốc khế", cayda: "cây đa|gốc đa|ngọn đa|cây cổ thụ", caucao: "cây cau|cau|gốc cau", hondaa: "tảng đá|hòn đá", choi: "chổi|cái chổi", khoai: "khoai|củ khoai|khoai lang", lua: "lúa|bông lúa|thóc|gạo|gạo nếp|hạt gạo", riu: "rìu|chiếc rìu|lưỡi rìu|rìu sắt|rìu vàng|rìu bạc|lưỡi búa|búa thần", cungten: "cung tên|giương cung", thi: "quả thị|thị", noi: "niêu cơm|nồi cơm|niêu|nồi khoai", ngoc: "viên ngọc|ngọc", quat: "quạt|quạt nan|chiếc quạt", thuyennan: "thuyền|thuyền buôn|thuyền rồng|thuyền độc mộc", dannguyet: "đàn thần|gảy đàn|đàn ra", boctrung: "trăm quả trứng", coi: "cối|cối xay|chiếc cối", trong: "trống|mặt trống", cong: "chim công", luoi: "kéo lưới|thả lưới", thang: "" }).forEach(([k, s]) => s && s.split("|").forEach(x => TU_XUA.set(x, k)));
"anh em|hai anh em|chị em|hai chị em|mọi người|anh hùng|trẻ em|các cụ|cha mẹ|bố mẹ|vợ chồng|hai vợ chồng|ông bà|hai ông bà|con người|đàn bà|đàn ông|chàng ơi|thần thông|quan tâm|đàn con|đàn bò|đàn chim|đàn lợn|đàn kiến|tổ tiên|nhà trời|cửa nhà trời|lên trời|về trời|trên trời|bầu trời|trời đất|trời tối|trời sáng|trời rét|trời nắng|trời mưa|trời xanh|trời trong|trời đã|trời hạn|trời làm|trời đổ|cổng trời|tận trời|trời cao|trời đánh|trời định|trời lạnh|con thuyền trăng|ngựa của|rồng rã|ròng rã|thầy thuốc|bà góa|cơn mưa rồng|hoa tay|lễ vật".split("|").forEach(x => { if (x !== "bà góa") TU_XUA.set(x, null); });
["đảo đá", "hòn đảo dựng lên", "đảo to", "đảo nhỏ"].forEach(x => TU_XUA.set(x, "hondaa"));
["trống không", "kho trống", "núi sóc", "chăm sóc", "thịt lợn", "sân rồng", "ngọc hoàng", "chuột lột", "cặp bánh chưng", "trứng gà", "cục vàng", "ổ gà", "ổ gà con", "ngà voi", "kho cá", "cá kho", "nồi cá kho", "con ốc", "gấu bông", "nước hoa bưởi", "hoa bưởi", "hoa cả", "mèo con", "hội hoa"].forEach(x => TU_XUA.set(x, null));
["hoa tai", "đôi hoa tai", "chiếc hoa tai"].forEach(x => TU_XUA.set(x, null));
["hoa đào", "cành đào", "cây đào", "hoa mai"].forEach(x => TU_XUA.set(x, "caydao"));
["quả bầu", "giàn bầu"].forEach(x => TU_XUA.set(x, "quabau"));
const LAM = new Map();
Object.entries({
  ngu: "ngủ|thiếp đi|ngủ say|ngủ ngon|chợp mắt|nhắm mắt|khép mắt|lim dim|khò khò|khò", day: "thức dậy|tỉnh dậy|ngủ dậy|choàng tỉnh|mở mắt|bừng tỉnh",
  khoc: "khóc|òa khóc|nước mắt|mếu|mếu máo|thút thít|sụt sịt|buồn|buồn bã|rưng rưng|thở dài|cúi đầu|cúi mặt", nga: "ngã|vấp|trượt chân|lăn ra|lăn|ngã lăn", chay: "chạy|đuổi|lao|phóng|vội vã|ùa ra",
  bay: "bay|bay lên|vỗ cánh|bay đi|lơ lửng", nhay: "nhảy|reo|reo lên|vỗ tay|hoan hô|nhảy cẫng|mừng rỡ|mừng quá|vui sướng|sung sướng|múa|khiêu vũ", om: "ôm|ôm chầm|nắm tay|sà vào|tựa vào|dựa vào|khoác vai|cõng|bế", hat: "hát|cất tiếng hát|ngân nga|thổi sáo|kéo đàn|chơi đàn|gáy|hót",
  run: "run|run rẩy|sợ|sợ hãi|giật mình|lạnh|rét|run lên|run cầm cập|hồi hộp|lo lắng", an: "ăn|nhai|gặm|nếm|uống|húp|liếm", boi: "bơi|lặn|trôi|dập dềnh", di: "bước|đi qua|đi đến|đi tiếp|đi tìm|đi về|đi dạo|đi theo|lên đường|leo|leo lên|trèo|trèo lên|rón rén|đi vào|đi ra|bò|dẫn", cuoi: "cười|bật cười|mỉm cười|phì cười|tủm tỉm|vui|khúc khích|thích chí", nghi: "nghĩ|suy nghĩ|gãi đầu|ngắm|nhìn|lắng nghe|ngạc nhiên|ngẩn ra|im lặng"
}).forEach(([k, s]) => s.split("|").forEach(x => LAM.set(x, k)));
["buồn ngủ", "đi ngủ", "giấc ngủ", "ngủ quên", "phòng ngủ", "đèn ngủ", "buồn cười", "máy bay", "mặt mũi buồn", "sâu ăn"].forEach(x => LAM.set(x, null));
LAM.set("buồn cười", "cuoi");
const UU_TIEN = ["ngu", "day", "khoc", "om", "nhay", "nga", "bay", "chay", "hat", "run", "an", "boi", "di", "cuoi", "nghi"];
const PHU = new Set(["không", "chưa", "đừng", "chẳng", "khỏi", "hết", "thôi", "đỡ"]);

const NOI = new Map();
Object.entries({
  nuoc: "đáy biển|đáy hồ|dưới biển|lặn xuống|rạn san hô|rừng rong|biển sâu|san hô", mua: "trời mưa|mưa rơi|mưa đổ|cơn mưa|mưa to|đổ mưa|mưa ào|mưa tầm tã|mưa bắt đầu", tuyet: "tuyết rơi|trên tuyết|tuyết phủ|bông tuyết|tảng băng", bien: "bờ biển|bãi biển|bãi cát|ra biển|mặt biển|sóng vỗ|ngoài khơi",
  rung: "khu rừng|vào rừng|trong rừng|cánh rừng|bìa rừng|cả rừng", phong: "giường|trong nhà|căn phòng|phòng|bếp|vào nhà|trong bếp|trong lớp|lớp học|trần nhà", chieu: "hoàng hôn|mặt trời lặn|chiều xuống|buổi chiều|chiều hôm|chiều đến", sao: "đầy sao|trời sao|những ngôi sao|bầu trời đêm|các ngôi sao", lang: "ngôi làng|trong làng|cả làng|làng|chợ|con phố|cả phố", nui: "đỉnh núi|lên núi|ngọn núi|sườn núi", doi: "ngọn đồi|quả đồi|lên đồi|cánh đồng|đồng cỏ|ra vườn|khu vườn|trong vườn|ngoài đồng|bãi cỏ", ao: "bờ ao|bờ suối|bờ sông|con suối|dòng sông|bờ hồ"
}).forEach(([k, s]) => s.split("|").forEach(x => NOI.set(x, k)));
const NOI_XUA = new Map(NOI), CANH_XUA = { phong: "nhatranh", lang: "que", doi: "dong", bien: "baicat" };
NOI_XUA.forEach((v, k) => { if (CANH_XUA[v]) NOI_XUA.set(k, CANH_XUA[v]); });
Object.entries({ cung: "hoàng cung|cung vua|vào cung|về cung|cung điện|kinh đô|lâu đài|thiên đình|sân rồng|tâu vua|vua cha|tòa lâu đài", nuoc: "thủy cung|đáy sông|đáy nước|dưới nước", ho: "giữa hồ|mặt hồ|trên hồ|cái hồ|lòng hồ|quanh hồ|hồ ba bể|hồ tả vọng", dong: "ra đồng|ruộng|bờ mương|nương|đồng xa", rung: "rừng|đốn củi|gốc đa", baicat: "biển|hòn đảo|đảo|bờ cát", nui: "núi", que: "hội|đầu làng|cổng làng|xóm", nhatranh: "căn nhà|trong bếp|trong góc nhà" }).forEach(([k, s]) => s.split("|").forEach(x => NOI_XUA.set(x, k)));
const TRONG = new Set(["phong", "nhatranh", "cung"]);
const TOI = new Set(["đêm", "tối", "khuya"]), SANG = new Set(["sáng hôm", "sáng ra", "buổi sáng", "sáng sớm", "trời sáng", "buổi trưa", "nắng", "sáng nay"]);

const tach = s => s.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, " ").trim().split(" ");
// Tìm mọi cụm có trong từ điển, cụm dài được ưu tiên
function quet(w, map, dai = 4) {
  const ra = [];
  for (let i = 0; i < w.length; i++) for (let d = Math.min(dai, w.length - i); d; d--) {
    const k = w.slice(i, i + d).join(" ");
    if (map.has(k)) { ra.push([map.get(k), i, d]); i += d - 1; break; }
  }
  return ra;
}

/* ---------- Chuẩn bị một truyện ---------- */
const TAI = { dai: "tho", to: "chuot", voi: "voi", cu: "cu", sung: "trau", de: "de", huou: "huou", cup: "cho", heo: "heo", khi: "khi", sutu: "sutu", truc: "truc", ho: "ho" };
const nhanBia = ([k, , , , o = {}]) => k !== "thu" ? k : TAI[o.tai] || (o.tai === "nhon" ? (!o.duoi ? "meo" : o.m === "#f08c45" ? "cao" : "soc") : o.gai ? "nhim" : "gau");
const NGUOI = new Set(["be", "be2", "me", "bo", "ba", "ong_", "congchua", "khonglo", "tienca", "chang", "nang", "vua", "quan", "ongbut", "quy"]);
const NHA_MAU = { me: "#e88fa8", bo: "#6f8fe0", ba: "#8a6fb8", ong: "#5c7f9c", em: "#ffd27a" };
let T = null;   // truyện đang dựng

function chuanBi(t, dong, tenBe) {
  const b = window.VE.bia(t.id), tuyChon = {}, coBe = t.noi.includes("{be}");
  let vai = null, tu = TU;
  if (t.vai) {
    vai = {}; tu = new Map(TU_XUA); tuyChon.nang = { mu: 1 }; const da = new Set();
    Object.entries(t.vai).forEach(([k, [ten, hinh, o = {}]]) => {
      const ma = "v_" + k; vai[ma] = [hinh, hinh === "bo" || hinh === "ong_" || hinh === "bac" ? { khan: 1, ...o } : o];
      ten.split("|").forEach(x => { tu.set(x, da.has(x) ? [].concat(tu.get(x), ma) : ma); da.add(x); });
    });
  }
  // Tách lời kể ra khỏi lời thoại: hành động và người xuất hiện chỉ lấy ở lời kể
  let mo = false, doanCu = 0; const thoai = [];
  const w = dong.map((d, i) => {
    if (d.d !== doanCu) { mo = false; doanCu = d.d; }
    let ke = "", noi = mo; for (const k of d.c) { if (k === "“") { mo = noi = true; ke += " . "; } else if (k === "”") mo = false; else if (!mo) ke += k; }
    const x = tach(ke).filter(Boolean); thoai[i] = noi ? (x.length ? 1 : 2) : 0; return x;
  });
  // Tên riêng của các bé trong truyện, kèm bé gái hay bé trai
  const tenRieng = new Map(); for (const [, g, r] of t.noi.matchAll(/([Cc]ô|[Cc]ậu|[Cc]hú) bé (?:tên là |tên )?(\p{Lu}\p{L}+)/gu)) if (!TU.has(r.toLowerCase())) tenRieng.set(r.toLowerCase(), /^cô$/i.test(g) ? "gai" : "trai");
  const gioi = coBe ? "" : (t.noi.match(/([Cc]ô|[Cc]ậu|[Cc]hú) bé/) || [])[1]?.toLowerCase() === "cô" ? "gai" : "trai";
  const nv = b ? b.slice(1).map(x => ({ n: nhanBia(x), s: x[3], o: x[4] || {} })) : [];
  nv.forEach(x => { if (!tuyChon[x.n] && !(vai && x.n === "be")) tuyChon[x.n] = x.o; });
  if (vai) tuyChon.be2 = { ao: "#c98a4a", bui: 1 };
  const nguoi = nv.filter(x => song(x.n)).sort((x, y) => y.s - x.s);
  let chinh = vai ? Object.keys(vai)[0] : coBe ? "be" : (nguoi[0] || nv.slice().sort((x, y) => y.s - x.s)[0])?.n;
  if (!chinh) { const d = w.flatMap(x => quet(x, TU)).find(x => x[0] && song(x[0])); chinh = d ? d[0] : "be"; }
  const ten = coBe ? tach(tenBe).join(" ") : "";
  T = { t, vai, tu, dong, w, thoai, tenRieng, gioi, coCoGiao: /[Cc]ô (giáo|y tá|Y tá)|Cô Giáo/.test(t.noi), tuyChon, chinh, coBe, ten, nguoi: !vai && (NGUOI.has(chinh) || nv.some(x => x.n === "be")), nen: b ? b[0] : "doi", vatBia: nv.find(x => !song(x.n) && x.n !== chinh && x.n !== "trang" && x.n !== "sao" && !(vai && (x.n in TROI || Object.values(vai).some(v => v[0] === x.n))))?.n, canh: [], dem: [] };
  // Cảnh nền và ngày đêm của từng đoạn, nối tiếp từ đoạn trước
  let canh = T.nen, dem = false; const soDoan = dong[dong.length - 1].d + 1, doan = Array.from({ length: soDoan }, () => []);
  dong.forEach((d, i) => doan[d.d].push(...w[i], "."));
  if (T.chinh === "be" && gioi === "gai") tuyChon.be = { ...tuyChon.be, nu: 1 };
  if (gioi !== "gai" && gioi && !vai) tuyChon.be2 = { nu: 1 };
  // Trong truyện của Hươu Cao Cổ, chữ "Hươu" cũng là bạn ấy
  T.goiTat = {}; [["caoco", "huou"], ["truc", "gau"], ["cavoi", "ca"], ["cangua", "ca"], ["canhcut", "chim"], ["tete", "de"], ["doi_", "chuot"]].forEach(([a, b]) => { if (T.chinh === a) T.goiTat[b] = a; });
  const nuoc = T.nen === "nuoc" && !vai; if (vai && canh === "nuoc") canh = "baicat";
  doan.forEach((x, k) => {
    if (k) {
      const dem2 = {}; quet(x, vai ? NOI_XUA : NOI).forEach(([c]) => { if (!nuoc || ["nuoc", "bien", "baicat", "ao"].includes(c)) dem2[c] = (dem2[c] || 0) + 1; });
      const [ten2, so] = Object.entries(dem2).sort((a, b) => b[1] - a[1])[0] || [];
      if (so && !(dem2[canh] >= so)) canh = ten2;
      const cum = x.map((a, i) => a + " " + x[i + 1]);
      if (x.some(a => TOI.has(a))) dem = true; else if (x.some(a => SANG.has(a)) || cum.some(a => SANG.has(a))) dem = false;
    }
    T.canh.push(canh); T.dem.push(dem);
  });
}
// Ai và vật gì xuất hiện trong câu i
function trongCau(i) {
  const w = T.w[i], q = quet(w, T.tu).flatMap(([n, v, d]) => Array.isArray(n) ? n.map(a => [a, v, d]) : [[n, v, d]]), ra = [];
  if (T.ten && (" " + w.join(" ") + " ").includes(" " + T.ten + " ")) ra.push("be");
  const be = g => T.chinh === "be" && g === T.gioi ? "be" : "be2";
  if (T.nguoi) T.tenRieng.forEach((g, r) => { if (w.includes(r)) ra.push(be(g)); });
  q.forEach(([n, vt, d], k) => {
    if (!n) return;
    if (T.vai && n[0] === "@") { if (n === "@tre") ra.push("be2"); return; }
    if (n[0] === "@") {
      const sau = q[k + 1], lien = sau && sau[1] === vt + d && sau[0] && song(sau[0]) ? sau[0] : null;
      const vai = n.slice(1);
      if (lien && lien !== T.chinh) return;              // "bác Rùa": lấy Rùa
      if (lien && !["me", "bo", "ba", "ong"].includes(vai)) return;
      if (lien) { q[k + 1] = [null]; return ra.push("nha-" + vai); }   // "mẹ Gấu" trong truyện của Gấu Con
      if (vai === "co2") { if (T.nguoi) ra.push(T.coCoGiao ? "co" : be("gai")); return; }
      if (vai === "trai" || vai === "gai") { if (T.nguoi || d > 1) ra.push(T.nguoi ? be(vai) : "be2"); return; }
      if (vai === "tre") return ra.push("be2");
      if (vai === "co" || vai === "bac") return T.nguoi && ra.push(vai);
      if (T.nguoi) return ra.push({ me: "me", bo: "bo", ba: "ba", ong: "ong_", em: "be2" }[vai]);
      return ra.push("nha-" + vai);
    }
    ra.push(T.goiTat[n] || n);
  });
  return [...new Set(ra)];
}
// Hai dạng của cùng một người (Gióng và tráng sĩ, bà và chim) không đứng cạnh nhau
const cungNguoi = (x, y) => !!T.vai && (vaiCua(x)?.[1].thay === y || vaiCua(y)?.[1].thay === x);
const NOIRA = new Set(["nói", "hỏi", "đáp", "kêu", "reo", "bảo", "gọi", "thì", "trả", "cười", "thầm", "hét", "thưa", "khen", "giục", "rủ", "dặn", "xin"]);
function trangThai(i) {
  const d = T.dong[i].d; let dau = i; while (dau && T.dong[dau - 1].d === d) dau--;
  let ai = T.vai ? [] : [T.chinh], vat = [], troi = [], chu = T.chinh;
  // Bạn đồng hành ở cuối đoạn trước đi cùng sang đoạn này nếu vẫn ở nơi cũ
  if (d && T.canh[d - 1] === T.canh[d]) for (let k = dau - 1; k >= Math.max(0, dau - 4) && T.dong[k].d === d - 1 && ai.length < 3; k--) trongCau(k).forEach(x => { if ((song(x) || x.startsWith("nha-")) && !ai.includes(x) && ai.length < 3) ai.push(x); });
  for (let k = dau; k <= i; k++) {
    const co = trongCau(k); let s = co.filter(x => song(x) || x.startsWith("nha-") || x === T.chinh);
    if (T.vai) { s = s.filter(x => !s.some(y => vaiCua(y)?.[1].thay === x)); ai = ai.filter(y => !s.some(x => cungNguoi(x, y))); }
    s.forEach(x => { if (!ai.includes(x)) ai.push(x); });
    if (T.vai) { ai = ai.filter(y => vaiCua(y) || !ai.some(x => vaiCua(x) && L(x) === y)); s = s.filter(x => ai.includes(x)); }
    while (ai.length > 4) { const bo = ai.findIndex(x => x !== T.chinh && !s.includes(x)); ai.splice(bo < 0 ? ai.length - 1 : bo, 1); }
    co.forEach(x => { if (x in TROI) troi = [x]; else if (!s.includes(x) && !(T.vai && song(x))) vat = [...vat.filter(y => y !== x), x].slice(-2); });
    if (s.length) chu = s[0];
  }
  if (!ai.length || T.vai && i > dau && d === T.dong[T.dong.length - 1].d && !ai.includes(T.chinh) && ai.length < 3 && !ai.some(x => cungNguoi(x, T.chinh))) { ai.push(T.chinh); if (ai.length === 1) chu = T.chinh; }
  // Câu chỉ có lời thoại: tìm câu kể ngay sau xem ai nói
  const thoai = T.thoai[i];
  if (thoai === 2) for (let k = i + 1; k < T.dong.length && T.dong[k].d === d; k++) if (T.thoai[k] !== 2) {
    if (T.w[k].slice(0, 7).some(x => NOIRA.has(x))) { const s = trongCau(k).find(x => song(x) || x.startsWith("nha-") || x === T.chinh); if (s) { chu = s; if (!ai.includes(s)) { ai.push(s); if (ai.length > 4) ai.splice(1, 1); } } }
    break;
  }
  let tuBia = false;
  if (!vat.length && T.vatBia && !(T.vatBia in TROI) && ai.length < (T.vai ? 2 : 3)) { vat = [T.vatBia]; tuBia = true; }
  if (!troi.length && T.vatBia in TROI && !TRONG.has(T.canh[d])) troi = [T.vatBia];
  if (ai.length > 2) vat = vat.slice(-1);
  if (ai.length > 3) vat = [];
  // Cử chỉ của câu
  const w = T.w[i]; let lam = "";
  const thay = quet(w, LAM).filter(([a, vt]) => a && !PHU.has(w[vt - 1]) && !PHU.has(w[vt - 2])).map(x => x[0]);
  lam = UU_TIEN.find(a => thay.includes(a)) || (thoai ? "noi" : "");
  const cuoiTruyen = d === T.dong[T.dong.length - 1].d;
  if (cuoiTruyen && i > dau && ["", "noi", "nghi", "ngu", "di"].includes(lam)) lam = "ngu";
  if (tuBia && ["chay", "di", "bay", "boi"].includes(lam) && !TRONG.has(T.canh[d])) vat = [];
  // Cảnh vắng thì có con vật nhỏ bay qua cho vui mắt
  const dem = T.dem[d] || cuoiTruyen;
  if (ai.length + vat.length === 1 && !["phong", "nhatranh", "cung", "mua", "tuyet", "sao"].includes(T.canh[d])) ai.push(...[T.canh[d] === "nuoc" ? "ca" : dem ? "domdom" : d % 2 ? "buom" : "chim"].filter(x => x !== T.chinh && !(T.vai && Object.values(T.vai).some(v => v[0] === x))));
  return { canh: T.canh[d], dem, ai, vat, troi, chu: ai.includes(chu) ? chu : ai.includes(T.chinh) ? T.chinh : ai[0], lam };
}

/* ---------- Dựng hình ---------- */
const NS = "http://www.w3.org/2000/svg";
const g = (lop, cha) => { const x = document.createElementNS(NS, "g"); if (lop) x.setAttribute("class", lop); cha?.append(x); return x; };
let goc, nen, quay, troi_, dangChay = false, nenDi = false, man, sauLung, dienVien, truoc, co = new Map(), canhNay = "", ngatNen;
function hinhCua(n, ngu) {
  let k = L(n), o = { ...(vaiCua(n)?.[1] || T.tuyChon[n] || {}) };
  if (n.startsWith("nha-")) { k = T.chinh; o = { ...(T.tuyChon[k] || {}), ao: NHA_MAU[n.slice(4)] }; }
  if (ngu) o.ngu = 1; else delete o.ngu;
  return V[k](o);
}
// Tách tay, chân, đầu của hình thành từng nhóm để cử động riêng, và thêm cái miệng biết nói
const LA = /^rotate\((-?)\d+ (-?)[234]\d (5\d|60)\)$/;
function tachKhop(hinh, k) {
  if (!(k in DAT) || !NGUOI.has(k) && !["gau", "tho", "soc", "cao", "nhim", "chuot", "meo", "cho", "cu", "huou", "voi", "heo", "khi", "sutu", "ho", "truc", "de", "trau", "bosua", "chon", "co", "bac", "quy"].includes(k) || k === "congchua") return;
  const con = [...hinh.children], so = (x, a) => +x.getAttribute(a); let cuoiThan = -1;
  const boc = (x, lop) => { const b = g(lop); x.replaceWith(b); b.append(x); };
  con.forEach((x, i) => {
    const the = x.tagName, la = LA.exec(x.getAttribute("transform") || "");
    if (la) boc(x, "tay " + (la[2] ? "tt" : "tp"));
    else if (the === "ellipse" && so(x, "cy") === 93) boc(x, "chan " + (so(x, "cx") < 0 ? "ct" : "cp"));
    else if (the === "rect" && so(x, "y") >= 88 && so(x, "height") < 15) boc(x, "chan " + (so(x, "x") < -5 ? "ct" : "cp"));
    else if (!(the === "ellipse" && so(x, "cy") > 45)) return;
    cuoiThan = i;
  });
  if (cuoiThan < 0) return;
  const dau = g("dau"), sau = [...hinh.children].slice(cuoiThan + 1); hinh.append(dau); dau.append(...sau);
  if (k !== "voi" && k !== "cu") dau.insertAdjacentHTML("beforeend", `<ellipse class="mieng" cx="0" cy="${NGUOI.has(k) || k === "co" || k === "bac" ? 14 : 17}" rx="5.500" ry="4.500" fill="#7a3040"/>`);
}
const coNguoi = n => n.startsWith("nha-") ? cao(T.chinh) * ({ em: .66 }[n.slice(4)] || 1.17) : cao(n);
function dungNguoi(n) {
  const x = g("nv an", n in TROI ? sauLung : song(n) || n.startsWith("nha-") || n === T.chinh ? dienVien : sauLung), lam = g("lam", x), tho = g("tho", lam), hinh = g("", tho), hieu = g("hieu", x);
  hinh.innerHTML = hinhCua(n); tachKhop(hinh, n.startsWith("nha-") ? T.chinh : L(n));
  const b = hinh.getBBox(), h = Math.min(coNguoi(n), 178), s = Math.min(h / (b.height || 1), 210 / (b.width || 1));
  hinh.setAttribute("transform", `scale(${s.toFixed(3)}) translate(${(-b.x - b.width / 2).toFixed(1)} ${(-b.y - b.height).toFixed(1)})`);
  tho.style.animationDelay = -(co.size * .7) + "s";
  const a = { x, lam, hinh, hieu, h: b.height * s, w: b.width * s, ngu: false, cu: "" }; co.set(n, a); return a;
}
const BUI = '<ellipse class="bui" cx="-16" cy="-3" rx="6" ry="4"/><ellipse class="bui b2" cx="-26" cy="-2" rx="5" ry="3"/><ellipse class="bui b3" cx="-20" cy="-6" rx="4" ry="3"/>';
const LEN = { ngu: '<path class="z" d="M0 0h9l-9 11h9"/><path class="z z2" d="M12 -14h7l-7 9h7"/>', khoc: '<path class="le" d="M0 0q6 8 0 11q-6 -3 0 -11Z"/>', hat: '<path class="not" d="M0 0v-15l9 -3v15"/><circle class="not" cx="-3" cy="0" r="3.500"/><circle class="not" cx="6" cy="-3" r="3.500"/>', om: '<path class="tim2" d="M0 6q-13 -8 -9 -15q5 -5 9 2q4 -7 9 -2q4 7 -9 15Z"/>', nghi: '<circle class="ngam" r="2.500"/><circle class="ngam" cx="7" cy="-8" r="3.500"/><circle class="ngam" cx="16" cy="-19" r="6"/>' };

const IT_DONG = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
function datCanh(c, dem) {
  goc.classList.toggle("dem2", dem);
  if (c === canhNay) return; canhNay = c;
  const cu = [...nen.children], m = g("lopnen an", nen);
  const ve = `<g transform="translate(0 -34)">${CANH[c]()}${c === "bien" ? '<path d="M0 276Q120 236 250 262T400 246V300H0Z" fill="#d9bd92"/>' : ""}</g>`;
  m.innerHTML = `<g>${ve}${TRONG.has(c) ? "" : `<g transform="translate(800 0) scale(-1 1)">${ve}</g><g transform="translate(800 0)">${ve}</g>`}</g>`;
  troi_ = TRONG.has(c) || IT_DONG() ? null : m.firstChild.animate([{ transform: "translateX(0)" }, { transform: "translateX(-800px)" }], { duration: 40000, iterations: Infinity }); troi_?.pause();
  m.getBBox(); m.classList.remove("an");
  clearTimeout(ngatNen); ngatNen = setTimeout(() => cu.forEach(x => x.remove()), 1600);
  const r = (i, k) => { const v = Math.sin(i * 91.7 + k * 47.3) * 9973; return v - Math.floor(v); };
  const hat = (so, f) => Array.from({ length: so }, (_, i) => f(i, r(i, 1), r(i, 2))).join("");
  truoc.innerHTML = c === "mua" ? hat(26, (i, x, y) => `<path class="mua" style="animation-delay:-${(y * 1.4).toFixed(2)}s" d="M${(x * 420).toFixed()} -20l-4 15"/>`)
    : c === "tuyet" ? hat(20, (i, x, y) => `<circle class="tuyet" style="animation-delay:-${(y * 9).toFixed(1)}s" cx="${(x * 400).toFixed()}" cy="-6" r="${(1.8 + r(i, 3) * 1.8).toFixed(1)}"/>`)
    : c === "nuoc" ? hat(10, (i, x, y) => `<circle class="bot" style="animation-delay:-${(y * 8).toFixed(1)}s" cx="${(x * 400).toFixed()}" cy="250" r="${(2 + r(i, 3) * 4).toFixed(1)}"/>`)
    : c === "sao" || c === "rung" ? hat(6, (i, x, y) => `<circle class="lap" style="animation-delay:-${(y * 4).toFixed(1)}s" cx="${(20 + x * 360).toFixed()}" cy="${(c === "sao" ? 12 + y * 80 : 90 + y * 110).toFixed()}" r="2.400"/>`)
    : ["doi", "chieu", "ao", "nui", "dong", "que", "ho", "cung"].includes(c) ? hat(9, (i, x, y) => `<path class="canh" style="animation-delay:-${(y * 14).toFixed(1)}s;animation-duration:${(12 + x * 6).toFixed(1)}s" fill="${i % 2 ? "#f7b9cc" : "#ffd9a0"}" d="M${(x * 440).toFixed()} -8q7 -5 10 1q-3 6 -10 -1Z"/>`) : "";
}
function toi(i) {
  if (!T || !goc) return;
  const s = trangThai(Math.min(i, T.dong.length - 1)), nuoc = s.canh === "nuoc";
  datCanh(s.canh, s.dem);
  const dongHanh = ["chay", "di"].includes(s.lam) && !TRONG.has(s.canh), can = [...s.troi, ...s.vat, ...s.ai];
  co.forEach((a, n) => { if (!can.includes(n)) { a.x.classList.add("an"); co.delete(n); setTimeout(() => a.x.remove(), 900); } });
  // Người ở mặt đất chia đều bề ngang; con biết bay ở trên cao
  const dat = s.ai.filter(n => nuoc || !bayCao(n)), bay = s.ai.filter(n => !nuoc && bayCao(n));
  const vatTo = s.vat.length ? 1 : 0, cho = dat.length + vatTo;
  can.forEach(n => { if (!co.has(n)) dungNguoi(n).moi = true; });
  const be = [...dat.map(n => co.get(n).w), ...(vatTo ? [Math.max(...s.vat.map(n => co.get(n).w)) + (s.vat.length > 1 ? 60 : 0)] : [])], tong = be.reduce((a, b) => a + b, 0), ho = (388 - tong) / (cho + 1);
  const gian = ho >= 0 ? ho : (388 - tong) / Math.max(1, cho - 1), X = k => 6 + Math.max(ho, 0) + be.slice(0, k).reduce((a, b) => a + b + gian, 0) + be[k] / 2, dich = {};
  if (s.lam === "om" && s.ai.length > 1) { const kia = dat.find(n => n !== s.chu), a = dat.indexOf(s.chu), b = dat.indexOf(kia); if (a >= 0 && b >= 0) { const xa = X(b) - X(a), r = xa / 2 - Math.sign(xa) * 40; dich[s.chu] = r; dich[kia] = -r; } }
  can.forEach(n => {
    const a = co.get(n), moi = a.moi; a.moi = false; let x, y;
    if (s.troi.includes(n)) { x = n === "cauvong" ? 200 : s.canh === "phong" ? 80 : 318; y = 14 + a.h; }
    else if (s.vat.includes(n)) { const k = s.vat.indexOf(n); x = X(cho - 1) + (s.vat.length > 1 ? (k ? 34 : -34) : 0); y = 222 + k * 6; }
    else if (bay.includes(n)) { const k = bay.indexOf(n); x = dat.length ? [292, 110, 200][k % 3] : [200, 90, 310][k % 3]; y = (dat.length > 2 ? 34 : a.h > 70 ? 66 : 92) + k * 22 + a.h / 2; }
    else { const k = dat.indexOf(n); x = X(k) + (dich[n] || 0); y = nuoc ? Math.min(226, 150 + a.h / 2 + (k % 2 ? 26 : -14)) : 230 - (k % 2) * 5; }
    a.x.classList.toggle("noi", nuoc && !s.vat.includes(n) || bayCao(n) || n in TROI);
    if (moi) { a.x.style.transition = "none"; a.x.style.transform = `translate(${x < 200 ? x - 60 : x + 60}px,${y}px)`; a.x.getBBox(); getComputedStyle(a.x).opacity; a.x.style.transition = ""; }
    a.x.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; a.x.classList.remove("an");
    // Cử chỉ: nhân vật của câu làm, bạn được ôm cũng làm theo; ai đang ngủ thì ngủ tiếp tới hết đoạn
    const lam = n === s.chu ? s.lam : dich[n] ? "om" : dongHanh && dat.includes(n) ? "di" : "", ngu = lam === "ngu" || (a.ngu && !lam && !moi && s.dem);
    if (ngu !== a.ngu) { a.ngu = ngu; a.hinh.innerHTML = hinhCua(n, ngu); tachKhop(a.hinh, n.startsWith("nha-") ? T.chinh : L(n)); }
    const cu = ngu ? "ngu" : lam || (n === s.chu ? "nhe" : "");
    if (cu !== a.cu) { a.cu = cu; a.lam.setAttribute("class", "lam " + (cu ? "l-" + cu : "")); a.hieu.innerHTML = LEN[cu] ? `<g transform="translate(${cu === "khoc" ? 14 : 24} ${cu === "khoc" ? -a.h * .62 : -a.h - 4})">${LEN[cu]}</g>` : cu === "chay" || cu === "nhay" ? BUI : ""; }
    a.dx = x; a.dy = y;
  });
  // Nền trôi khi nhân vật đi, chạy, bay, bơi
  nenDi = ["chay", "di", "bay", "boi"].includes(s.lam) && !TRONG.has(s.canh) && !s.vat.some(v => !["thuyen", "thuyennan", "xe", "tau"].includes(v));
  if (troi_) { troi_.playbackRate = s.lam === "chay" ? 2.2 : 1; nenDi && dangChay ? troi_.play() : troi_.pause(); }
  // Máy quay: đầu đoạn lùi xa cho thấy cả cảnh, rồi từ từ lại gần người đang nói hay đang làm
  const a = co.get(s.chu), dauDoan = !i || T.dong[i - 1].d !== T.dong[Math.min(i, T.dong.length - 1)].d; let z = 1, cx = 200, cy = 120;
  if (a && !dauDoan) {
    const gan = Math.min(1.9, Math.max(1.25, 170 / a.h));
    z = ["noi", "khoc", "cuoi", "nghi", "hat", "ngu", "an", "run"].includes(s.lam) ? gan : ["om", "nhay", "nga"].includes(s.lam) ? 1.3 : ["chay", "di", "bay", "boi"].includes(s.lam) ? 1.18 : i % 2 ? 1.12 : 1.2;
    cx = s.lam === "om" ? 200 : a.dx; cy = a.dy - a.h * .6;
  }
  const dat2 = (x, q) => { const tx = Math.min(0, Math.max(400 - 400 * q, 200 - cx * q)), ty = Math.min(0, Math.max(240 - 240 * q, 125 - cy * q)); x.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${q.toFixed(3)})`; };
  dat2(quay, z); dat2(nen, 1 + (z - 1) * .45);
}
window.SanKhau = {
  mo(el, t, dong, tenBe) {
    chuanBi(t, dong, tenBe); co = new Map(); canhNay = ""; clearTimeout(ngatNen);
    el.innerHTML = '<svg class="sankhau nghi" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true"></svg>'; goc = el.firstChild;
    nen = g("", goc); man = document.createElementNS(NS, "rect"); man.setAttribute("class", "man"); man.setAttribute("width", 400); man.setAttribute("height", 240); goc.append(man);
    nen.setAttribute("class", "quay"); quay = g("quay", goc); sauLung = g("", quay); dienVien = g("", quay); truoc = g("", goc); troi_ = null;
  },
  toi, trangThai, chay(b) { dangChay = b; goc?.classList.toggle("nghi", !b); if (troi_) b && nenDi ? troi_.play() : troi_.pause(); }
};
})();
