// Cài ứng dụng lên iPhone, iPad: giữ truyện trên máy và chỉ cách thêm vào màn hình chính.
"use strict";
(() => {
  // Bản mở từ tệp trên Windows hoặc nằm trong trang Claude thì không cần phần này
  if (!("serviceWorker" in navigator) || location.protocol === "file:" || window.top !== window.self) return;
  const o = document.getElementById("caiMay"), tinh = document.getElementById("caiTinh");
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const daCai = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;
  let an = false; try { an = localStorage.getItem("tkd.caiDong") === "1"; } catch {}
  o.hidden = !apple || daCai || an;
  document.getElementById("caiDong").onclick = () => { o.hidden = true; try { localStorage.setItem("tkd.caiDong", "1"); } catch {} };
  tinh.textContent = "Đang tải truyện về máy…";
  // Mất mạng thì đăng ký lại có thể báo lỗi, nhưng truyện đã nằm sẵn trên máy
  navigator.serviceWorker.register("sw.js").catch(e => { if (!navigator.serviceWorker.controller) throw e; }).then(() => navigator.serviceWorker.ready)
    .then(() => { tinh.textContent = "Đã tải xong, mất mạng vẫn mở được."; })
    .catch(() => { tinh.textContent = "Chưa tải được truyện về máy. Hãy mở lại khi có mạng."; });
  if (daCai) navigator.storage?.persist?.().catch(() => {});
})();
