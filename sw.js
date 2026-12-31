// Giữ cả ứng dụng trên máy để mở được khi mất mạng.
// Mỗi lần sửa ứng dụng thì đổi số BAN, máy của các con sẽ tự lấy bản mới.
"use strict";
const BAN = "tkd-4";
const TEP = ["./", "app.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png",
  ..."kho-truyen truyen-ngan truyen-vua truyen-dai them-co-tich them-dong-vat them-gia-dinh them-kham-pha them-long-tot them-tu-lap ct-truyen-thuyet ct-than-ky ct-su-tich ct-them-1 ct-them-2 ct-them-3 bia hinh-them hinh-co-tich tranh-dong hoc-cung choi giong/muc-luc ung-dung cai-dat-may".split(" ").map(x => x + ".js")];
const CHU = "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700&family=Nunito:wght@400;600;700&display=swap";

// Phông chữ: thiếu thì ứng dụng dùng chữ của máy, không làm hỏng việc cài
async function layChu(kho) {
  const r = await fetch(CHU); if (!r.ok) return;
  const css = await r.clone().text(); await kho.put(CHU, r);
  const can = css.split("/*").filter(x => /^ (vietnamese|latin|latin-ext) \*/.test(x)).flatMap(x => x.match(/https:[^)]+/g) || []);
  await Promise.all([...new Set(can)].map(u => kho.add(u)));
}
self.addEventListener("install", e => e.waitUntil((async () => {
  const kho = await caches.open(BAN);
  // Mỗi tệp thử tối đa ba lần, để mạng chập chờn không làm hỏng cả lần cài
  const lay = async (x, lan = 1) => {
    try { const r = await fetch(new Request(x, { cache: "reload" })); if (!r.ok) throw new Error(x + " " + r.status); await kho.put(x, r); }
    catch (e) { if (lan >= 3) throw e; await new Promise(ok => setTimeout(ok, 800 * lan)); return lay(x, lan + 1); }
  };
  await Promise.all(TEP.map(x => lay(x)));
  await layChu(kho).catch(() => {});
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("tkd-") && k !== BAN) await caches.delete(k);
  await self.clients.claim();
})()));
// Tệp tiếng đã cất thì phát từ máy. iPhone xin từng khúc nên phải cắt đúng khúc nó cần.
async function tiengCat(r) {
  const co = await (await caches.open("giong-tkd")).match(r.url); if (!co) return fetch(r);
  const m = /bytes=(\d+)-(\d*)/.exec(r.headers.get("range") || ""); if (!m) return co;
  const b = await co.blob(), a = +m[1], z = Math.min(m[2] ? +m[2] : b.size - 1, b.size - 1);
  if (a >= b.size) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${b.size}` } });
  return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Accept-Ranges": "bytes", "Content-Range": `bytes ${a}-${z}/${b.size}`, "Content-Length": String(z - a + 1) } });
}
self.addEventListener("fetch", e => {
  const r = e.request; if (r.method !== "GET") return;
  if (/\/giong\/.+\.mp3$/.test(new URL(r.url).pathname)) return e.respondWith(tiengCat(r));
  if (/\/tranh\/.+\.jpg$/.test(new URL(r.url).pathname)) return e.respondWith(caches.open("tranh-tkd").then(k => k.match(r.url)).then(co => co || fetch(r)));
  e.respondWith((async () => {
    const kho = await caches.open(BAN);
    const co = await kho.match(r.mode === "navigate" ? "./" : r.url, { ignoreSearch: r.mode === "navigate", ignoreVary: true });
    return co || fetch(r);
  })());
});
