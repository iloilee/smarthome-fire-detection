# Anubis SmartHome IoT — Fire, Gas Leak & Home Automation System

[![Live Demo](https://img.shields.io/badge/Live%20Demo-iot.anubis.id.vn-0284c7?style=for-the-badge)](https://iot.anubis.id.vn)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2B%20D1-f38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![ESP32](https://img.shields.io/badge/ESP32-PlatformIO%20Arduino-00979d?style=for-the-badge&logo=espressif&logoColor=white)](https://platformio.org/)

Hệ thống nhà thông minh IoT 3 phòng (**Phòng Khách · Phòng Ngủ · Phòng Bếp**) tích hợp **giám sát nhiệt độ/độ ẩm**, **cảnh báo rò rỉ khí gas (> 600 ppm)**, **điều khiển thiết bị thời gian thực qua MQTT WebSocket**, **mở cửa bằng Keypad**, **chế độ tự động theo cảm biến chuyển động PIR**, và **trang quản trị dữ liệu lịch sử** chạy trên **Cloudflare Workers + Hono + Cloudflare D1**.

- **Live Web App:** https://iot.anubis.id.vn
- **1-Click Demo:** Nhấn **Demo Admin (1-click)** hoặc **Demo User** ngay tại trang `/login`
- **Tài khoản mẫu:**
  - Admin: `admin` / `123456`
  - User: `user` / `123456`
  - Keypad mở cửa Phòng Khách: `1234`

---

## Giao diện thực tế (Live Production Screenshots)

### 1. Cảnh báo rò rỉ khí Gas vượt ngưỡng (> 600 ppm) — Phòng Bếp
![Cảnh báo rò rỉ khí gas Phòng Bếp](docs/screenshots/01-kitchen-gas-alert.png)

### 2. Điều khiển thiết bị, cảm biến PIR & Keypad cửa — Phòng Khách
![Điều khiển thiết bị và Keypad Phòng Khách](docs/screenshots/02-living-room-control.png)

### 3. Bảng quản trị hệ thống, biểu đồ lịch sử & CRUD D1 — Admin Dashboard
![Bảng quản trị hệ thống Admin](docs/screenshots/03-admin-dashboard.png)

---

## Kiến trúc hệ thống (Architecture)

```mermaid
flowchart LR
    ESP["ESP32 Nodes (3 Phòng)<br/>DHT11 · MQ Gas · PIR · Keypad · Relay/Servo"]
    SIM["Python Simulator<br/>simulator/simulate_esp32.py"]
    MQTT["EMQX Public Broker<br/>broker.emqx.io (1883 / WSS 8084)<br/>Topics: ANUBIS_IOT/*"]
    WORKER["Cloudflare Worker (Hono + TypeScript)<br/>https://iot.anubis.id.vn"]
    D1[("Cloudflare D1 (SQLite)<br/>smarthome-iot-db")]
    UI["Web Dashboard (SSR + Chart.js + Leaflet)<br/>24/7 Live Demo Simulator + MQTT WSS"]

    ESP -->|"Publish telemetry / Subscribe commands"| MQTT
    SIM -->|"Publish telemetry / Subscribe commands"| MQTT
    ESP -->|"HTTPS GET /GetPhong*.php"| WORKER
    SIM -->|"HTTPS GET /GetPhong*.php"| WORKER
    WORKER <-->|"SQL queries / Batch inserts"| D1
    UI <-->|"WSS MQTT (Paho)"| MQTT
    UI <-->|"REST API + Signed Cookie Auth"| WORKER
```

---

## Tính năng chính

- **24/7 Live Demo Simulator + Dual Mode:** Tự động mô phỏng dữ liệu cảm biến trực tiếp trên trình duyệt để trải nghiệm bất kỳ lúc nào (ngay cả khi không cắm mạch ESP32 thật), đồng thời hỗ trợ chuyển sang chế độ **ESP32 MQTT** để nhận dữ liệu thật qua `wss://broker.emqx.io:8084/mqtt` trên topic `ANUBIS_IOT/*`.
- **Cảnh báo khẩn khí Gas & Nhiệt độ cao:** Tự động phát âm thanh Web Audio, bật banner khẩn cấp khi khí gas vượt `600 ppm` (hoặc thử ngay bằng nút **Mô phỏng rò rỉ Gas**), và lưu log vào D1 (rate-limit 60s để tránh spam log).
- **Điều khiển 3 phòng riêng biệt:** Bật/tắt **Đèn, Quạt thông gió, Máy lạnh**, **Đóng/Mở Rèm cửa**, bật **AutoMode** theo cảm biến PIR (Phòng Khách) và xác thực **Keypad mở cửa** (`/api/door/verify`).
- **Tương thích ngược endpoint ESP32 cũ:** Worker hỗ trợ trực tiếp `GET /GetPhongKhach.php`, `GET /GetPhongNgu.php`, `GET /GetPhongBep.php` để firmware ESP32 hoặc script mô phỏng ghi dữ liệu thẳng vào Cloudflare D1.
- **Admin Dashboard (`/admin`):** Xem biểu đồ 30 điểm gần nhất, phân trang lịch sử Gas/Nhiệt độ/Độ ẩm, lọc nhật ký hoạt động, thêm/xoá thiết bị & tài khoản, cùng bản đồ vị trí cảm biến OpenStreetMap + Leaflet.
- **Bảo mật:** Mật khẩu hash bằng **PBKDF2-SHA256** (100,000 iterations), session cookie ký **HMAC-SHA256** (`HttpOnly`, `SameSite=Lax`, `Secure`), phân quyền RBAC giữa User và Admin, không lưu hardcoded secrets trong mã nguồn.

---

## Cấu trúc thư mục

```text
.
├── worker/                   # Backend & Web UI chính (Cloudflare Workers + Hono + D1)
│   ├── src/
│   │   ├── index.ts          # Entrypoint, SSR routes & legacy /GetPhong*.php ingest
│   │   ├── auth.ts           # PBKDF2-SHA256 & HMAC-SHA256 signed session middleware
│   │   ├── types.ts          # TypeScript bindings & domain models
│   │   ├── routes/api.ts     # REST APIs (/api/auth/*, /api/rooms/*, /api/admin/*)
│   │   └── ui/               # Dark-slate UI, Chart.js & Leaflet templates
│   ├── schema.sql            # D1 SQLite schema & seed data
│   └── wrangler.jsonc        # Cloudflare Workers & D1 configuration
├── PhongBep/PhongBep/        # Firmware ESP32 Phòng Bếp (PlatformIO Arduino)
├── PhongKhach/PhongKhach/    # Firmware ESP32 Phòng Khách (PlatformIO Arduino)
├── PhongNgu/PhongNgu/        # Firmware ESP32 Phòng Ngủ (PlatformIO Arduino)
├── simulator/                # Bộ mô phỏng ESP32 3 phòng bằng Python (MQTT + HTTPS)
├── webIOT/                   # Phiên bản PHP/MySQL gốc (chạy local XAMPP)
├── docs/screenshots/         # Ảnh chụp thực tế từ https://iot.anubis.id.vn
└── quantrac_moitruong.sql    # Database SQL mẫu cho bản PHP/MySQL local
```

---

## Hướng dẫn chạy & phát triển

### 1. Chạy Worker cục bộ hoặc deploy lên Cloudflare

```bash
cd worker
npm install
npm run typecheck
npm run build

# Khởi tạo schema & dữ liệu mẫu cho D1 local / remote
npx wrangler d1 execute smarthome-iot-db --local --file=./schema.sql
npx wrangler d1 execute smarthome-iot-db --remote --file=./schema.sql

# Chạy dev local hoặc deploy
npx wrangler dev
npx wrangler deploy
```

### 2. Chạy bộ mô phỏng 3 phòng ESP32 (Python)

```bash
pip install paho-mqtt requests

# Đẩy dữ liệu trực tiếp lên Live Demo (https://iot.anubis.id.vn) & MQTT ANUBIS_IOT/*
python simulator/simulate_esp32.py

# Hoặc trỏ về XAMPP local (http://localhost/webIOT)
python simulator/simulate_esp32.py --local
```

### 3. Biên dịch Firmware ESP32 (PlatformIO)

```bash
python -m platformio run -d PhongBep/PhongBep
python -m platformio run -d PhongKhach/PhongKhach
python -m platformio run -d PhongNgu/PhongNgu
```
