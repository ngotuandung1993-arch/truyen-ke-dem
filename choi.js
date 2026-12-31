// Đố vui, tô màu, phần cùng con sau truyện và khung lời thoại. ung-dung.js đưa các hàm dùng chung vào qua K.
"use strict";
window.CHOI = (() => {
const $ = id => document.getElementById(id);
const tron = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const HOC = id => window.HOC_CUNG[id];
const LOA = '<svg class="ic" viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>';
const SAO = '<svg class="ic saoic" viewBox="0 0 24 24"><path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/></svg>';

/* ---------- Một lượt đố ---------- */
// ds: [câu hỏi, đúng, sai, sai, id truyện]; xong(số câu đúng) gọi khi trả lời hết
function luotDo(o, ds, K, xong) {
  let k = 0, dung = 0;
  const ve = () => {
    const [cau, dap, s1, s2, id] = ds[k], chon = tron([dap, s1, s2]);
    o.innerHTML = `<div class="do"><div class="dohang"><small>Câu ${k + 1} trên ${ds.length}</small><button class="phang docdo" aria-label="Đọc câu đố">${LOA} Đọc câu đố</button></div>
      ${id && o.dataset.tranh ? `<div class="dotranh">${K.bia(id)}</div>` : ""}<h3 tabindex="-1">${K.an(cau)}</h3>
      <div class="dap">${chon.map((x, i) => `<button><b>${"ABC"[i]}</b>${K.an(x)}</button>`).join("")}</div><p class="ketqua" role="status"></p></div>`;
    o.querySelector(".docdo").onclick = () => { K.dung(); K.noi(cau + " " + chon.map((x, i) => "ABC"[i] + ", " + x + ".").join(" "), () => {}, m => { o.querySelector(".ketqua").textContent = m; }); };
    const nut = [...o.querySelectorAll(".dap button")];
    nut.forEach((b, i) => { b.onclick = () => {
      const ok = chon[i] === dap; if (ok) dung++;
      nut.forEach((x, j) => { x.disabled = true; if (chon[j] === dap) x.classList.add("dung"); }); if (!ok) b.classList.add("sai");
      const p = o.querySelector(".ketqua"); p.innerHTML = `<span>${ok ? "Đúng rồi!" : "Gần đúng rồi. Đáp án là: " + K.an(dap) + "."}</span>`;
      const t = document.createElement("button"); t.className = "chinh"; t.textContent = k + 1 < ds.length ? "Câu tiếp" : "Xem kết quả";
      t.onclick = () => { K.imLang(); if (++k < ds.length) { ve(); o.querySelector("h3").focus({ preventScroll: true }); } else xong(dung); }; p.append(t); t.focus({ preventScroll: true });
    }; });
  };
  ve();
}
const dayDu = id => HOC(id)[4].map(c => [...c, id]);
const ketQua = (d, n) => d === n ? "Giỏi quá, đúng hết!" : d >= n / 2 ? "Khá lắm!" : "Nghe lại truyện rồi mình chơi tiếp nhé.";
const daySao = (d, n) => `<div class="daysao" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i class="${i < d ? "co" : ""}">${SAO}</i>`).join("")}</div>`;

/* ---------- Trang đố vui ---------- */
function veDoVui(K) {
  const o = $("oDo"), sao = K.lay("sao", 0), bo = K.tatCa().filter(t => HOC(t.id)), nghe = bo.filter(t => K.daNghe[t.id]);
  const LOAI = [["Đố dân gian", "Con gì, quả gì, cái gì", () => window.DO_VUI, "ct-tri-khon"], ["Đố trong truyện", "Nhân vật nào, chuyện gì xảy ra", () => bo.flatMap(t => dayDu(t.id)), "ct-em-be-thong-minh"],
    ...(nghe.length > 2 ? [["Truyện con đã nghe", nghe.length + " truyện", () => nghe.flatMap(t => dayDu(t.id)), "ct-thach-sanh"]] : []), ["Trộn tất cả", "Mỗi thứ một ít", () => [...tron(window.DO_VUI).slice(0, 6), ...tron(bo).slice(0, 6).map(t => tron(dayDu(t.id))[0])], "ct-muoi-hai-giap"]];
  o.innerHTML = `<p class="ph">Mỗi lượt mười câu, mỗi câu đúng được một ngôi sao. ${sao ? "Con đang có " + sao + " ngôi sao." : ""}</p><div class="chude">${LOAI.map(([a, b, , id], i) => `<button data-do="${i}"><span>${K.bia(id)}</span>${a}<small>${b}</small></button>`).join("")}</div>`;
  o.querySelectorAll("[data-do]").forEach(b => { b.onclick = () => choi(LOAI[b.dataset.do]); });
  const choi = l => {
    o.innerHTML = '<button class="phang" id="doVe">Chọn loại khác</button><div id="doO" data-tranh="1"></div>'; $("doVe").onclick = () => { K.imLang(); veDoVui(K); }; scrollTo(0, 0);
    const ds = tron(l[2]()).slice(0, 10);
    luotDo($("doO"), ds, K, d => {
      K.luu("sao", K.lay("sao", 0) + d);
      $("doO").innerHTML = `<div class="do giua">${daySao(d, ds.length)}<h2>${ketQua(d, ds.length)}</h2><p>Con trả lời đúng ${d} trên ${ds.length} câu.</p><button class="chinh">Chơi lượt nữa</button></div>`;
      $("doO").querySelector(".chinh").onclick = () => choi(l);
    });
  };
}

/* ---------- Tô màu ---------- */
const MAU = [["Đỏ", "#e8574e"], ["Cam", "#f59a3c"], ["Vàng", "#ffd45e"], ["Xanh lá", "#6dbb5a"], ["Xanh đậm", "#2f7d5b"], ["Xanh trời", "#7cc7ee"], ["Xanh biển", "#3a78c9"], ["Tím", "#9a7bd6"], ["Hồng", "#f59bb8"], ["Nâu", "#9a6a45"], ["Da", "#ffdcbd"], ["Xám", "#9a98a8"], ["Đen", "#33304a"], ["Trắng", "#ffffff"]];
let mau = "#e8574e";
const sang = m => { const x = /^#([\da-f]{6})$/i.exec(m.length === 4 ? "#" + [...m.slice(1)].map(c => c + c).join("") : m); if (!x) return 1; const v = parseInt(x[1], 16); return ((v >> 16) * .3 + (v >> 8 & 255) * .59 + (v & 255) * .11) / 255; };
// Biến bìa truyện thành tranh nét: miếng màu nào cũng thành ô trắng, chi tiết nhỏ và tối thì giữ làm nét
function netVe(svg) {
  const o = [];
  svg.querySelectorAll("path,circle,ellipse,rect").forEach(x => {
    const f = x.getAttribute("fill"), op = +(x.getAttribute("opacity") || 1);
    if (!f || f === "none") { const w = +(x.getAttribute("stroke-width") || 1); if (op < .5) x.remove(); else { x.setAttribute("stroke", "#4a4560"); x.setAttribute("stroke-width", Math.min(w, 3)); x.style.pointerEvents = "none"; } return; }
    const b = x.getBBox(), nho = Math.max(b.width, b.height);
    if (op < .7) return x.remove();
    if (nho < 9) { if (sang(f) > .45) x.remove(); else x.style.pointerEvents = "none"; return; }
    x.dataset.goc = f; x.removeAttribute("opacity"); x.setAttribute("fill", "#ffffff"); x.setAttribute("stroke", "#4a4560"); x.setAttribute("stroke-width", 1.6); x.setAttribute("vector-effect", "non-scaling-stroke"); x.setAttribute("stroke-linejoin", "round"); o.push(x);
  });
  return o;
}
function veToMau(K, id) {
  const o = $("oMau"), daTo = K.lay("tomau", {});
  if (!id) {
    const bo = K.tatCa().filter(t => HOC(t.id)), sau = t => daTo[t.id] ? 0 : 1;
    o.innerHTML = `<p class="ph">Chọn một bức tranh, chọn màu rồi chạm vào chỗ muốn tô.</p><div class="luoi">${bo.sort((a, b) => sau(a) - sau(b)).map(t => `<div class="the"><button data-to="${t.id}"><span class="bia net">${K.hinh(t.id)}</span><h3>${K.an(K.tenTruyen(t))}</h3>${daTo[t.id] ? "<small>Đang tô dở</small>" : ""}</button></div>`).join("")}</div>`;
    o.querySelectorAll("[data-to]").forEach(b => { const s = b.querySelector("svg"), ds = netVe(s), c = daTo[b.dataset.to]; if (c) c.forEach(([i, m]) => ds[i]?.setAttribute("fill", m)); b.onclick = () => { veToMau(K, b.dataset.to); scrollTo(0, 0); }; });
    return;
  }
  const t = K.tim(id);
  o.innerHTML = `<div class="dohang"><button class="phang" id="mVe">Chọn tranh khác</button><h2>${K.an(K.tenTruyen(t))}</h2></div><div class="khungto">${K.hinh(id)}</div>
    <div class="bangmau" role="group" aria-label="Chọn màu">${MAU.map(([n, m]) => `<button style="background:${m}" data-mau="${m}" aria-label="${n}" title="${n}" aria-pressed="${m === mau}"></button>`).join("")}</div>
    <div class="dohang"><button id="mLui">Bỏ lần vừa tô</button><button id="mMau">Tô theo mẫu</button><button id="mXoa">Tô lại từ đầu</button><button class="chinh" data-nghe="${id}">Nghe truyện này</button></div>`;
  const ds = netVe(o.querySelector(".khungto svg")), lui = [], cu = daTo[id] || [];
  cu.forEach(([i, m]) => ds[i]?.setAttribute("fill", m));
  const cat = () => { const d = K.lay("tomau", {}), v = ds.map((x, i) => [i, x.getAttribute("fill")]).filter(x => x[1] !== "#ffffff"); if (v.length) d[id] = v; else delete d[id]; K.luu("tomau", d); $("mLui").disabled = !lui.length; };
  const doi = viec => { const truoc = ds.map(x => x.getAttribute("fill")); viec(); if (ds.some((x, i) => x.getAttribute("fill") !== truoc[i])) { lui.push(truoc); if (lui.length > 60) lui.shift(); } cat(); };
  ds.forEach(x => { x.style.cursor = "pointer"; x.onclick = () => doi(() => x.setAttribute("fill", mau)); });
  o.querySelectorAll("[data-mau]").forEach(b => { b.onclick = () => { mau = b.dataset.mau; o.querySelectorAll("[data-mau]").forEach(y => y.setAttribute("aria-pressed", y === b)); }; });
  $("mLui").disabled = true; $("mLui").onclick = () => { lui.pop()?.forEach((m, i) => ds[i].setAttribute("fill", m)); cat(); };
  $("mMau").onclick = () => doi(() => ds.forEach(x => x.setAttribute("fill", x.dataset.goc)));
  $("mXoa").onclick = () => doi(() => ds.forEach(x => x.setAttribute("fill", "#ffffff")));
  $("mVe").onclick = () => veToMau(K);
}

/* ---------- Sau truyện: cùng con ---------- */
function sauTruyen(o, t, K) {
  const h = HOC(t.id); o.hidden = !h; if (!h) { o.replaceChildren(); return; }
  const [, bai, chuyen, nhom] = h, cung = K.tatCa().filter(x => x.id !== t.id && HOC(x.id)?.[3] === nhom);
  const ke = tron(cung).sort((a, b) => !!K.daNghe[a.id] - !!K.daNghe[b.id]).slice(0, 3), ten = window.BAI_HOC.find(b => b[0] === nhom)[1];
  o.innerHTML = `<section><h2>Điều nhỏ mang theo</h2><p>${K.an(bai)}</p></section><section><h2>Trò chuyện cùng con</h2><p>${K.an(chuyen)}</p></section>
    <section><h2>Đố con ba câu</h2><div id="doBa"></div></section>
    <section class="moito"><div class="bia net" id="toNho"></div><div><h2>Tô màu bức tranh này</h2><button id="toNgay">Lấy màu ra tô</button></div></section>
    <div class="muc"><header><h2>Truyện cùng bài học: ${K.an(ten)}</h2></header><div class="luoi">${ke.map(K.the).join("")}</div></div>`;
  $("toNho").innerHTML = K.hinh(t.id); netVe($("toNho").firstElementChild);
  $("toNgay").onclick = () => { K.di("to-mau"); veToMau(K, t.id); };
  const choi = () => luotDo($("doBa"), dayDu(t.id), K, d => {
    K.luu("sao", K.lay("sao", 0) + d); $("doBa").innerHTML = `<div class="do giua">${daySao(d, 3)}<h3>${ketQua(d, 3)}</h3><button>Chơi lại</button></div>`; $("doBa").querySelector("button").onclick = choi;
  });
  choi();
}

/* ---------- Lời thoại ---------- */
const RANH = "(?![\\p{L}])";
function timVai(t) {
  if (!t.vai) return () => null;
  const ds = Object.values(t.vai).flatMap(([ten, hinh, o = {}]) => ten.split("|").map(x => [x, hinh, o])).sort((a, b) => b[0].length - a[0].length);
  // Người nói là nhân vật đứng đầu mệnh đề gần dấu hai chấm nhất; không chắc thì không ghi tên
  return dan => {
    for (const md of dan.split(/[,.;!?]/).reverse()) {
      let gan = null; for (const [x, hinh, o] of ds) { const v = md.search(new RegExp("(^|[^\\p{L}])" + x + RANH, "iu")); if (v >= 0 && (!gan || v < gan.v)) { const d = v + (md.substr(v, x.length).toLowerCase() === x.toLowerCase() ? 0 : 1); gan = { v, x: md.substr(d, x.length), hinh, o }; } }
      if (gan) return gan;
    }
    return null;
  };
}
// Chia một đoạn (mảng câu) thành các khối: {loai:"ke"|"noi", vai, mieng:[[số câu, chữ]]}
function chiaLoi(cau, vaiCua) {
  const k = []; let trong = false, bong = false;
  const them = (loai, i, chu, vai) => { if (!chu.trim()) return; let c = k[k.length - 1]; if (!c || c.loai !== loai || vai !== undefined) k.push(c = { loai, vai, mieng: [] }); c.mieng.push([i, chu]); };
  cau.forEach((s, i) => s.replace(/“/g, "\n“").replace(/”/g, "”\n").split("\n").forEach(x => {
    if (x[0] === "“") {
      const c = k[k.length - 1], cuoi = c ? c.mieng[c.mieng.length - 1] : null, dan = cuoi && c.loai === "ke" ? cuoi[1].trim() : "";
      trong = true; bong = !c || dan.endsWith(":") || c.loai === "noi";
      bong ? them("noi", i, x, dan.endsWith(":") ? vaiCua(dan) : null) : them("ke", i, x);
    } else them(trong && bong ? "noi" : "ke", i, x);
    if (x.endsWith("”")) trong = false;
  }));
  return k;
}
const mat = v => { const f = window.VE.V[v.hinh]; return f ? `<svg viewBox="-44 -50 88 88" aria-hidden="true">${f(v.o)}</svg>` : ""; };

return { ve(trang, K) { if (trang === "do-vui") veDoVui(K); if (trang === "to-mau") veToMau(K); }, sauTruyen, timVai, chiaLoi, mat };
})();
