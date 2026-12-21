# Anubis SmartHome IoT — Fire, Gas Leak & Home Automation

[![Live Demo](https://img.shields.io/badge/Live%20Demo-iot.anubis.id.vn-0284c7?style=for-the-badge)](https://iot.anubis.id.vn)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![ESP32](https://img.shields.io/badge/ESP32-EMQX%20MQTT-00979d?style=for-the-badge&logo=espressif&logoColor=white)](https://platformio.org/)
[![Portfolio](https://img.shields.io/badge/Portfolio-iloilee.xyz-0f172a?style=for-the-badge)](https://iloilee.xyz)

[🇻🇳 Tiếng Việt](#tiếng-việt) · [🇬🇧 English](#english)

---

## Tiếng Việt

**Anubis SmartHome IoT** là hệ thống nhà thông minh 3 phòng (Phòng khách, Phòng ngủ, Nhà bếp) kết hợp giám sát rò rỉ gas, phát hiện cháy và tự động hóa an toàn, được tái xây dựng từ đồ án PHP cũ lên **Cloudflare Workers + D1**, **EMQX MQTT** và **ESP32**.

- **Bản chạy thử (Live Demo):** https://iot.anubis.id.vn
- **Portfolio:** https://iloilee.xyz

### ✨ Tính năng nổi bật
- **Hợp nhất cảm biến 3 tầng (Sensor Fusion):** Kết hợp cảm biến khí gas **MQ**, nhiệt/ẩm **DHT22** và tia lửa **KY-026** để lọc báo động giả, tự động bật quạt hút, ngắt điều hòa và mở khóa cửa khi có sự cố.
- **Điều khiển thời gian thực (EMQX MQTT):** Trung tâm điều khiển 3 phòng, kịch bản 1 chạm, khóa bàn phím, Edge Cron và trình giả lập ESP32 (`simulator/`).
- **Nhật ký sự cố & RBAC:** Thống kê thời gian phản hồi trung bình (**MTTR**), xuất báo cáo CSV/PDF, kiểm thử bảo mật bằng **Vitest** (`worker/test/security.test.ts`), tương thích ngược endpoint `/GetPhong*.php`.

### 📂 Cấu trúc & Chạy thử
- `worker/` — Ứng dụng production trên **Cloudflare Workers + D1** (`npm install && npm test && npm run dev`).
- `simulator/` — Bộ giả lập dữ liệu cảm biến ESP32/MQTT.
- `webIOT/` — Mã nguồn PHP đồ án gốc (chỉ lưu tham khảo học thuật, **không** deploy production).

---

## English

**Anubis SmartHome IoT** is a 3-room smart home & fire/gas safety platform rebuilt from a university course project onto **Cloudflare Workers + D1**, **EMQX MQTT**, and **ESP32**.

- **Live Demo:** https://iot.anubis.id.vn
- **Portfolio:** https://iloilee.xyz

### ✨ Key Features
- **3-Tier Sensor Fusion:** Combines **MQ gas**, **DHT22**, and **KY-026 flame** sensors to filter false alarms and trigger automated fan/AC/door safety cutoffs.
- **Realtime EMQX MQTT:** 3-room command center, 1-tap scenes, keypad lock, Edge Cron, and an ESP32 telemetry simulator (`simulator/`).
- **Incident Ledger & RBAC:** MTTR response analytics, CSV/PDF audit exports, Vitest security tests (`worker/test/security.test.ts`), and legacy `/GetPhong*.php` compatibility.

### 📂 Structure & Quick Start
- `worker/` — Production **Cloudflare Workers + D1** app (`npm install && npm test && npm run dev`).
- `simulator/` — ESP32/MQTT telemetry simulator.
- `webIOT/` — Original PHP course archive (kept for academic reference only; **not** deployed in production).

---

Part of [iloilee.xyz](https://iloilee.xyz) portfolio · Developed by **Le Huu Loi (iloilee)**
