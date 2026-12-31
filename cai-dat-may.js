// Cài ứng dụng lên iPhone, iPad: giữ truyện trên máy và chỉ cách thêm vào màn hình chính.
"use strict";
(() => {
  const o = document.getElementById("caiMay"), tinh = document.getElementById("caiTinh"), ua = navigator.userAgent;
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const daCai = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;
  // Mở ngay trong Zalo, Facebook thì giọng đọc và việc cài đều trục trặc: chỉ cách chuyển sang trình duyệt
  if (/Zalo|FBAN|FBAV|FB_IAB|Instagram|Messenger/i.test(ua) || (apple && !daCai && !/Safari\//.test(ua))) {
    const td = apple ? "Safari" : "trình duyệt";
    document.getElementById("caiTieu").textContent = "Hãy mở bằng " + td;
    document.getElementById("caiBuoc").innerHTML = "<li>Bấm nút ba chấm ở góc trên màn hình.</li><li>Chọn “Mở bằng " + td + "”.</li>";
    tinh.textContent = "Mở trong ứng dụng nhắn tin thì có thể không có tiếng và không cài được lên màn hình chính.";
    document.getElementById("caiDong").onclick = () => { o.hidden = true; }; o.hidden = false; return;
  }
  // Bản mở từ tệp trên Windows hoặc nằm trong trang Claude thì không cần phần này
  if (!("serviceWorker" in navigator) || location.protocol === "file:" || window.top !== window.self) return;
  let an = false; try { an = localStorage.getItem("tkd.caiDong") === "1"; } catch {}
  o.hidden = !apple || daCai || an;
  document.getElementById("caiDong").onclick = () => { o.hidden = true; try { localStorage.setItem("tkd.caiDong", "1"); } catch {} };
  tinh.textContent = "Đang tải truyện về máy…";
  // Mất mạng thì đăng ký lại có thể báo lỗi, nhưng truyện đã nằm sẵn trên máy
  navigator.serviceWorker.register("sw.js").catch(e => { if (!navigator.serviceWorker.controller) throw e; }).then(() => navigator.serviceWorker.ready)
    .then(taiTranh)
    .catch(() => { tinh.textContent = "Chưa tải được truyện về máy. Hãy mở lại khi có mạng."; });
  // Tranh bìa tải sau cùng, ba bức một lúc; mạng yếu thì lần mở sau tải tiếp phần còn thiếu
  async function taiTranh() {
    const kho = await caches.open("tranh-tkd"), con = window.KHO_TRUYEN.map(t => t.id).filter(id => id.startsWith("ct-")), n = con.length; let xong = 0, thieu = 0;
    const lay = async () => {
      for (let id; (id = con.shift());) {
        const u = `tranh/${id}.jpg`; try { if (!await kho.match(u)) await kho.add(u); } catch { thieu++; }
        xong++; if (!thieu) tinh.textContent = `Truyện đã nằm trên máy. Đang tải tranh: ${xong} trên ${n}`;
      }
    };
    await Promise.all([lay(), lay(), lay()]);
    tinh.textContent = thieu ? "Truyện đã nằm trên máy, mất mạng vẫn mở được. Còn thiếu vài bức tranh, lần sau có mạng sẽ tải tiếp." : "Đã tải xong, mất mạng vẫn mở được.";
  }
  // Có bản mới thì tự thay, nhưng đợi lúc không mở truyện hay đang gõ dở
  const sw = navigator.serviceWorker, dangCo = !!sw.controller;
  sw.addEventListener("controllerchange", () => {
    if (!dangCo) return;
    const h = setInterval(() => { if (document.body.classList.contains("dangdoc") || document.querySelector("dialog[open]") || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) return; clearInterval(h); location.reload(); }, 1500);
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden) sw.getRegistration().then(g => g?.update()).catch(() => {}); });
  if (daCai) navigator.storage?.persist?.().catch(() => {});
})();
