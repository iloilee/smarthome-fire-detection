import type { ActivityLogRow, DeviceRow, SafetyStateRow, SceneRow, ScheduleRow, SensorPoint, SessionUser } from "../types";
import { rewriteTopicPrefix, type BrowserMqttConfig } from "../mqtt-config";
import { APP_CSS } from "./styles";
import { ICONS, THEME_INIT_SCRIPT, escHtml, renderShell } from "./layout";

export function renderLoginPage(): string {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Đăng nhập · Anubis SmartHome IoT</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="shortcut icon" href="/favicon.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/favicon.svg" />
  <meta name="theme-color" id="meta-theme-color" content="#071316" />
  ${THEME_INIT_SCRIPT}
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>${APP_CSS}</style>
</head>
<body>
  <div class="auth-shell">
    <div class="auth-theme-float">
      <button type="button" id="theme-toggle-btn" class="theme-toggle-btn" title="Chuyển chế độ Sáng / Tối" aria-label="Chuyển chế độ Sáng / Tối">
        <span id="theme-toggle-icon" style="display:inline-flex;">${ICONS.sun}</span>
        <span id="theme-toggle-label">Sáng</span>
      </button>
    </div>

    <div class="auth-grid">
      <section class="auth-aside">
        <div>
          <div class="brand" style="margin-bottom:18px;">
            <span class="brand-mark">${ICONS.brand}</span>
            <span>Anubis SmartHome IoT</span>
          </div>
          <div class="auth-badges">
            <span class="pill demo">ESP32 · 3 Phòng</span>
            <span class="pill live">Sensor Fusion</span>
            <span class="pill">PWA · Edge Cron</span>
          </div>
          <h1 style="font-size:26px;font-weight:700;letter-spacing:-0.025em;line-height:1.25;margin-bottom:12px;">
            Trung tâm nhà thông minh &amp; cảnh báo cháy nổ thời gian thực
          </h1>
          <p style="color:var(--text-muted);font-size:14.5px;margin-bottom:22px;">
            Giám sát nhiệt độ, độ ẩm, khí gas MQ-2 và tia lửa KY-026 qua MQTT WSS, lưu trữ trên Cloudflare Workers + D1.
          </p>
          <ul class="feature-list">
            <li>${ICONS.alert}<span>Sensor Fusion 3 cấp + lọc nhiễu nấu ăn (Gas MA6, ΔT/Δt &amp; KY-026).</span></li>
            <li>${ICONS.flame}<span>Playbook sơ tán liên phòng: tự bật quạt hút, ngắt máy lạnh &amp; mở cửa thoát hiểm.</span></li>
            <li>${ICONS.clipboard}<span>Hồ sơ sự cố PCCC xuất CSV/PDF, Ngữ cảnh 1 chạm &amp; Lịch biểu tự động.</span></li>
          </ul>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:16px;">
          <div style="font-size:12.5px;color:var(--text-dim);margin-bottom:10px;">Trải nghiệm nhanh dành cho nhà tuyển dụng &amp; khách tham quan:</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" id="demo-admin-btn" class="btn btn-primary" style="flex:1;">Demo Admin (Chỉ xem)</button>
            <button type="button" id="demo-user-btn" class="btn" style="flex:1;">Demo User (Chỉ xem)</button>
          </div>
          <div style="font-size:12px;color:var(--text-dim);margin-top:10px;">
            Chế độ Demo chỉ cấp quyền xem trực quan (Read-Only), không cho phép thay đổi thiết bị hoặc dữ liệu hệ thống.
          </div>
        </div>
      </section>

      <section class="auth-form-pane">
        <div>
          <h2 style="font-size:21px;font-weight:700;letter-spacing:-0.02em;">Chào mừng trở lại</h2>
          <p style="font-size:13.5px;color:var(--text-muted);margin-top:4px;">Đăng nhập để điều khiển thiết bị 3 phòng và theo dõi an toàn PCCC.</p>
        </div>

        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn active" id="tab-login">Đăng nhập</button>
          <button type="button" class="tab-btn" id="tab-register">Đăng ký</button>
        </div>

        <div id="auth-alert" style="display:none;padding:10px 12px;border-radius:8px;font-size:13.5px;"></div>

        <form id="login-form" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;font-weight:600;">Tên đăng nhập</label>
            <input class="input" type="text" name="username" placeholder="Nhập username (ví dụ: admin)" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;font-weight:600;">Mật khẩu</label>
            <input class="input" type="password" name="password" placeholder="Nhập mật khẩu" required />
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:4px;padding:11px;">Đăng nhập hệ thống</button>
        </form>

        <form id="register-form" style="display:none;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;font-weight:600;">Họ tên hiển thị</label>
            <input class="input" type="text" name="tennguoidung" placeholder="Nguyễn Văn A" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;font-weight:600;">Tên đăng nhập</label>
            <input class="input" type="text" name="username" placeholder="3-32 ký tự (không dấu)" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;font-weight:600;">Mật khẩu</label>
            <input class="input" type="password" name="password" placeholder="Tối thiểu 6 ký tự" required />
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:4px;padding:11px;">Tạo tài khoản</button>
        </form>
      </section>
    </div>
  </div>

  <script>
    (function initLoginTheme() {
      const btn = document.getElementById('theme-toggle-btn');
      const icon = document.getElementById('theme-toggle-icon');
      const label = document.getElementById('theme-toggle-label');
      const meta = document.getElementById('meta-theme-color');
      const SUN_SVG = ${JSON.stringify(ICONS.sun)};
      const MOON_SVG = ${JSON.stringify(ICONS.moon)};

      function syncThemeUi() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        if (icon) icon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
        if (label) label.textContent = isDark ? 'Sáng' : 'Tối';
        if (meta) meta.setAttribute('content', isDark ? '#071316' : '#0d9488');
      }
      syncThemeUi();

      btn?.addEventListener('click', () => {
        const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
        else document.documentElement.removeAttribute('data-theme');
        try { localStorage.setItem('anubis_theme', next); } catch {}
        syncThemeUi();
      });
    })();

    const alertBox = document.getElementById('auth-alert');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    function showAlert(msg, isOk) {
      alertBox.style.display = 'block';
      alertBox.style.background = isOk ? 'var(--emerald-bg)' : 'var(--danger-bg)';
      alertBox.style.border = '1px solid ' + (isOk ? 'var(--emerald-border)' : 'var(--danger-border)');
      alertBox.style.color = isOk ? 'var(--emerald-text)' : 'var(--danger-text)';
      alertBox.textContent = msg;
    }

    tabLogin.addEventListener('click', () => {
      tabLogin.classList.add('active');
      tabRegister.classList.remove('active');
      loginForm.style.display = 'flex';
      registerForm.style.display = 'none';
      alertBox.style.display = 'none';
    });

    tabRegister.addEventListener('click', () => {
      tabRegister.classList.add('active');
      tabLogin.classList.remove('active');
      registerForm.style.display = 'flex';
      loginForm.style.display = 'none';
      alertBox.style.display = 'none';
    });

    async function doDemo(role) {
      const res = await fetch('/api/auth/demo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role })
      });
      const data = await res.json();
      if (data.ok) location.href = '/';
      else showAlert(data.error || 'Không thể đăng nhập demo.', false);
    }

    document.getElementById('demo-admin-btn').addEventListener('click', () => doDemo('admin'));
    document.getElementById('demo-user-btn').addEventListener('click', () => doDemo('user'));

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
      });
      const data = await res.json();
      if (data.ok) location.href = '/';
      else showAlert(data.error || 'Đăng nhập thất bại.', false);
    });

    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(registerForm);
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tennguoidung: fd.get('tennguoidung'),
          username: fd.get('username'),
          password: fd.get('password')
        })
      });
      const data = await res.json();
      if (data.ok) {
        showAlert(data.message, true);
        tabLogin.click();
      } else {
        showAlert(data.error || 'Đăng ký thất bại.', false);
      }
    });
  </script>
</body>
</html>`;
}

export interface RoomOverviewData {
  id_phong: number;
  tenphong: string;
  slug: string;
  devices: DeviceRow[];
  sensors: Record<string, number | null>;
}

const OVERVIEW_MQTT_MAP: Record<number, { topic: string; onCmd: string; offCmd: string; onState: string; offState: string; onAct: string; offAct: string }> = {
  6: { topic: "ANUBIS_IOT/PHONGKHACH", onCmd: "BATDENPHONGKHACH", offCmd: "TATDENPHONGKHACH", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật đèn Phòng Khách", offAct: "Tắt đèn Phòng Khách" },
  3: { topic: "ANUBIS_IOT/PHONGKHACH", onCmd: "BATMAYLANHPHONGKHACH", offCmd: "TATMAYLANHPHONGKHACH", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật máy lạnh Phòng Khách", offAct: "Tắt máy lạnh Phòng Khách" },
  13: { topic: "ANUBIS_IOT/PHONGKHACH", onCmd: "BATQUATPHONGKHACH", offCmd: "TATQUATPHONGKHACH", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật quạt Phòng Khách", offAct: "Tắt quạt Phòng Khách" },
  14: { topic: "ANUBIS_IOT/PHONGKHACH", onCmd: "MOREMPHONGKHACH", offCmd: "DONGREMPHONGKHACH", onState: "Mở", offState: "Đóng", onAct: "Mở rèm Phòng Khách", offAct: "Đóng rèm Phòng Khách" },
  9: { topic: "ANUBIS_IOT/PHONGNGU", onCmd: "BATDENPHONGNGU", offCmd: "TATDENPHONGNGU", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật đèn Phòng Ngủ", offAct: "Tắt đèn Phòng Ngủ" },
  8: { topic: "ANUBIS_IOT/PHONGNGU", onCmd: "BATMAYLANHPHONGNGU", offCmd: "TATMAYLANHPHONGNGU", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật máy lạnh Phòng Ngủ", offAct: "Tắt máy lạnh Phòng Ngủ" },
  15: { topic: "ANUBIS_IOT/PHONGNGU", onCmd: "BATQUATPHONGNGU", offCmd: "TATQUATPHONGNGU", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật quạt Phòng Ngủ", offAct: "Tắt quạt Phòng Ngủ" },
  16: { topic: "ANUBIS_IOT/PHONGNGU", onCmd: "MOREMPHONGNGU", offCmd: "DONGREMPHONGNGU", onState: "Mở", offState: "Đóng", onAct: "Mở rèm Phòng Ngủ", offAct: "Đóng rèm Phòng Ngủ" },
  10: { topic: "ANUBIS_IOT/PHONGBEP", onCmd: "BATDENPHONGBEP", offCmd: "TATDENPHONGBEP", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật đèn Phòng Bếp", offAct: "Tắt đèn Phòng Bếp" },
  11: { topic: "ANUBIS_IOT/PHONGBEP", onCmd: "BATMAYLANHPHONGBEP", offCmd: "TATMAYLANHPHONGBEP", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật máy lạnh Phòng Bếp", offAct: "Tắt máy lạnh Phòng Bếp" },
  17: { topic: "ANUBIS_IOT/PHONGBEP", onCmd: "BATQUATPHONGBEP", offCmd: "TATQUATPHONGBEP", onState: "Hoạt Động", offState: "Tắt", onAct: "Bật quạt Phòng Bếp", offAct: "Tắt quạt Phòng Bếp" },
};

export function renderOverviewPage(
  user: SessionUser,
  rooms: RoomOverviewData[],
  recentLogs: ActivityLogRow[],
  safetyState?: SafetyStateRow,
  scenes: SceneRow[] = [],
  schedules: ScheduleRow[] = [],
  mqttConfig?: BrowserMqttConfig
): string {
  const totalDevices = rooms.reduce((acc, r) => acc + r.devices.length, 0);
  const activeDevices = rooms.reduce(
    (acc, r) => acc + r.devices.filter((d) => ["Hoạt Động", "Mở"].includes(d.trangthai)).length,
    0
  );
  const kitchen = rooms.find((r) => r.id_phong === 3);
  const gasVal = safetyState ? Math.round(safetyState.gas_avg) : kitchen?.sensors?.Gas ?? 248;
  const kitchenTemp = safetyState ? Number(safetyState.temp).toFixed(1) : String(kitchen?.sensors?.NhietDo ?? 31.2);
  const safetyLevel = safetyState?.level ?? (gasVal > 600 ? "critical" : gasVal >= 350 ? "warning" : "normal");
  const gasDanger = safetyLevel === "critical";
  const gasWarning = safetyLevel === "warning";
  const gaugeOffset = (219.9 * (1 - Math.min(1000, Math.max(0, gasVal)) / 1000)).toFixed(1);
  const gaugeStroke = gasDanger ? "#ef4444" : gasWarning ? "#f59e0b" : "var(--accent)";

  const isStateOn = (st: string) => st.toLowerCase().includes("hoạt") || st.toLowerCase().includes("mở");

  const roomCards = rooms
    .map((room) => {
      const icon = room.id_phong === 1 ? ICONS.sofa : room.id_phong === 2 ? ICONS.bed : ICONS.chef;
      const temp = room.sensors.NhietDo ?? "--";
      const humi = room.sensors.DoAm ?? "--";
      const gas = room.sensors.Gas;
      const activeCnt = room.devices.filter((d) => isStateOn(d.trangthai)).length;
      const isRoomCritical = room.id_phong === 3 ? gasDanger : typeof temp === "number" && temp > 45;
      const isRoomWarn = room.id_phong === 3 ? gasWarning : typeof temp === "number" && temp >= 38;
      const pillCls = isRoomCritical ? "danger" : isRoomWarn ? "warning" : "live";
      const pillLabel = isRoomCritical ? "Khẩn cấp" : isRoomWarn ? "Cảnh báo sớm" : "Bình thường";

      const deviceRowsHtml = room.devices
        .map((dev) => {
          const on = isStateOn(dev.trangthai);
          if (dev.id_thietbi === 4) {
            return `
            <div class="room-device-item" data-static-dev="4" data-room-id="${room.id_phong}" data-on="${on}">
              <div style="min-width:0;">
                <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(dev.tenthietbi)}</div>
                <div style="font-size:12px;color:${on ? "var(--emerald-text)" : "var(--text-muted)"};font-weight:600;">${escHtml(dev.trangthai)} (Keypad)</div>
              </div>
              <a href="/rooms/living-room#door-pass" class="btn btn-sm">Mở PIN</a>
            </div>`;
          }
          const mapping = OVERVIEW_MQTT_MAP[dev.id_thietbi];
          if (!mapping) return "";
          const resolvedTopic = rewriteTopicPrefix(mapping.topic, mqttConfig?.prefix);
          return `
          <div class="room-device-item">
            <div style="min-width:0;">
              <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(dev.tenthietbi)}</div>
              <div class="mono" data-room-dev-state="${dev.id_thietbi}" style="font-size:11.5px;color:${on ? "var(--emerald-text)" : "var(--text-muted)"};">${escHtml(dev.trangthai)}</div>
            </div>
            <button type="button" class="ios-switch" role="switch" aria-checked="${on}" aria-label="${escHtml(dev.tenthietbi)}"
              data-overview-dev="${dev.id_thietbi}" data-room-id="${room.id_phong}" data-on="${on}"
              data-topic="${escHtml(resolvedTopic)}" data-on-cmd="${mapping.onCmd}" data-off-cmd="${mapping.offCmd}"
              data-on-state="${mapping.onState}" data-off-state="${mapping.offState}"
              data-on-act="${mapping.onAct}" data-off-act="${mapping.offAct}"></button>
          </div>`;
        })
        .join("");

      return `
      <section class="panel" style="display:flex;flex-direction:column;gap:14px;">
        <div class="panel-header" style="margin-bottom:0;">
          <div class="panel-title">${icon}<span>${escHtml(room.tenphong)}</span></div>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="pill demo mono" style="font-size:11.5px;padding:3px 8px;">ESP32 #${room.id_phong}</span>
            <span class="pill ${pillCls}">
              <span class="dot"></span>${pillLabel}
            </span>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(${room.id_phong === 3 ? 3 : 2},1fr);gap:10px;">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:10px 12px;">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:2px;">Nhiệt độ</div>
            <div class="mono" style="font-size:19px;font-weight:700;color:var(--amber);">${temp}°C</div>
          </div>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:10px 12px;">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:2px;">Độ ẩm</div>
            <div class="mono" style="font-size:19px;font-weight:700;color:var(--accent);">${humi}%</div>
          </div>
          ${
            room.id_phong === 3
              ? `<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:10px;padding:10px 12px;">
                   <div style="font-size:12px;color:var(--text-muted);margin-bottom:2px;">Khí Gas</div>
                   <div class="mono" style="font-size:19px;font-weight:700;color:${gasDanger ? "var(--danger-text)" : gasWarning ? "var(--amber-text)" : "var(--emerald-text)"};">${gas ?? "--"} <span style="font-size:12px;">ppm</span></div>
                 </div>`
              : ""
          }
        </div>

        <div class="room-device-list">${deviceRowsHtml}</div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:8px;margin-top:auto;border-top:1px solid var(--border);">
          <span style="font-size:12.5px;color:var(--text-muted);" data-room-count="${room.id_phong}" data-total="${room.devices.length}">${activeCnt}/${room.devices.length} thiết bị đang bật</span>
          <a href="/rooms/${room.slug}" class="btn btn-primary btn-sm">Chi tiết &amp; Biểu đồ</a>
        </div>
      </section>`;
    })
    .join("");

  const logRows = recentLogs
    .map(
      (l) => `
      <tr>
        <td class="mono">${escHtml(l.thoigian)}</td>
        <td>${escHtml(l.tenphong ?? "")}</td>
        <td>${escHtml(l.tenthietbi ?? "")}</td>
        <td>${escHtml(l.hanhdong)}</td>
        <td class="mono">${escHtml(l.username)}</td>
      </tr>`
    )
    .join("");

  const fusionLabel = gasDanger ? "KHẨN CẤP · CRITICAL" : gasWarning ? "CẢNH BÁO SỚM" : "AN TOÀN · NORMAL";
  const rateText = safetyState ? `${safetyState.temp_rate >= 0 ? "+" : ""}${Number(safetyState.temp_rate).toFixed(1)}°C/p` : "0.0°C/p";

  const sceneCardsHtml = scenes
    .map((sc) => {
      const iconSvg = sc.icon === "lock" ? ICONS.lock : sc.icon === "moon" ? ICONS.moon : ICONS.home;
      let actionCount = 0;
      try {
        const arr = JSON.parse(sc.actions_json || "[]");
        if (Array.isArray(arr)) actionCount = arr.length;
      } catch {}
      return `
        <button type="button" class="scene-card" data-scene-slug="${escHtml(sc.slug)}" data-scene-name="${escHtml(sc.name)}">
          <div style="display:flex;align-items:center;gap:12px;min-width:0;">
            <span class="scene-icon-badge" style="color:${escHtml(sc.color)};background:${escHtml(sc.color)}1f;">${iconSvg}</span>
            <div style="min-width:0;">
              <div style="font-weight:700;font-size:14.5px;">${escHtml(sc.name)}</div>
              <div style="font-size:12.5px;color:var(--text-muted);line-height:1.35;">${escHtml(sc.description)}</div>
            </div>
          </div>
          <span class="pill mono" style="font-size:11.5px;padding:3px 9px;flex-shrink:0;">${actionCount} lệnh</span>
        </button>`;
    })
    .join("");

  const nextSchedule = schedules.find((s) => Boolean(s.enabled));
  const dayMaskLabel = (m: string) => (m === "weekdays" ? "T2–T6" : m === "weekends" ? "Cuối tuần" : "Hàng ngày");
  const schedulesHtml = schedules
    .map(
      (sch) => `
      <div class="schedule-row" data-schedule-id="${sch.id}">
        <div style="display:flex;align-items:center;gap:12px;min-width:0;">
          <span class="schedule-time mono">${escHtml(sch.time_hhmm)}</span>
          <div style="min-width:0;">
            <div style="font-weight:600;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escHtml(sch.name)}</div>
            <div style="font-size:12px;color:var(--text-muted);">
              ${escHtml(sch.scene_name ?? sch.scene_slug)} · ${dayMaskLabel(sch.days_mask)}
              ${sch.last_run_date ? ` · Đã chạy ${escHtml(sch.last_run_date)}` : ""}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
          <button type="button" class="btn btn-sm" onclick="window.__runSchedule(${sch.id})">Chạy</button>
          <button type="button" class="ios-switch" role="switch" aria-checked="${Boolean(sch.enabled)}" aria-label="Bật/tắt lịch ${escHtml(sch.name)}" data-on="${Boolean(sch.enabled)}" onclick="window.__toggleSchedule(${sch.id}, ${sch.enabled ? 0 : 1})"></button>
          <button type="button" class="btn btn-sm btn-danger" onclick="window.__delSchedule(${sch.id})">×</button>
        </div>
      </div>`
    )
    .join("");

  const sceneOptionsHtml = scenes
    .map((sc) => `<option value="${escHtml(sc.slug)}">${escHtml(sc.name)}</option>`)
    .join("");

  const body = `
    <div class="page-head">
      <div>
        <h1>Trung tâm điều khiển SmartHome</h1>
        <p class="page-sub">Sensor Fusion đa cảm biến, Playbook sơ tán liên phòng và điều khiển 3 phòng qua MQTT &amp; Edge API.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <a href="/rooms/kitchen" class="btn btn-danger">${ICONS.flame}<span>Phòng Bếp &amp; Gas</span></a>
        ${user.loai_tk === 1 ? `<a href="/admin" class="btn">${ICONS.database}<span>Quản trị &amp; Báo cáo</span></a>` : ""}
      </div>
    </div>

    <!-- BENTO TOP ROW (7fr Command Card + 5fr 1-Touch Scenes) -->
    <div class="bento-top">
      <section class="panel bento-command-card ${gasDanger ? "alert" : gasWarning ? "warning" : ""}" id="overview-fusion-box">
        <div class="panel-header" style="margin-bottom:0;">
          <div>
            <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:var(--text-muted);">Trung tâm An toàn Cháy nổ · Sensor Fusion</div>
            <h2 style="font-size:18px;font-weight:700;margin-top:2px;">Phòng Bếp — Giám sát Gas &amp; Nhiệt độ</h2>
          </div>
          <span class="pill ${gasDanger ? "danger" : gasWarning ? "warning" : "live"}" id="overview-fusion-level">${fusionLabel}</span>
        </div>

        <div class="command-inner">
          <div class="gauge-box">
            <svg viewBox="0 0 180 112" style="width:176px;height:110px;overflow:visible;" aria-label="Đồng hồ nồng độ khí Gas">
              <path d="M 20 95 A 70 70 0 0 1 160 95" fill="none" stroke="var(--border-strong)" stroke-width="14" stroke-linecap="round" />
              <path id="overview-gauge-fill" class="gauge-arc" d="M 20 95 A 70 70 0 0 1 160 95" fill="none" stroke="${gaugeStroke}" stroke-width="14" stroke-linecap="round" stroke-dasharray="219.9" stroke-dashoffset="${gaugeOffset}" />
              <text id="overview-gauge-ppm" x="90" y="76" text-anchor="middle" font-size="26" font-weight="800" fill="var(--text)" class="mono">${gasVal}</text>
              <text x="90" y="96" text-anchor="middle" font-size="11.5" fill="var(--text-muted)">ppm · Ngưỡng 600</text>
            </svg>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            <div class="telemetry-pills">
              <div class="telemetry-pill">
                <div class="telemetry-pill-label">Nhiệt độ</div>
                <div class="telemetry-pill-val mono" style="color:var(--amber);" id="overview-temp-val">${kitchenTemp}°C</div>
              </div>
              <div class="telemetry-pill">
                <div class="telemetry-pill-label">ΔT / phút</div>
                <div class="telemetry-pill-val mono" style="color:var(--accent);" id="overview-rate-val">${rateText}</div>
              </div>
              <div class="telemetry-pill">
                <div class="telemetry-pill-label">Lửa KY-026</div>
                <div class="telemetry-pill-val" style="color:${safetyState?.flame ? "var(--danger-text)" : "var(--emerald-text)"};" id="overview-flame-val">${safetyState?.flame ? "CÓ LỬA" : "An toàn"}</div>
              </div>
            </div>

            <div style="font-size:13px;color:var(--text-muted);" id="overview-fusion-reason">${escHtml(safetyState?.reason ?? "Môi trường ổn định (Gas < 350 ppm, Nhiệt < 38°C)")}</div>
            <div class="mono" style="font-size:12px;color:var(--text-dim);">
              Hoạt động: <strong style="color:var(--text);" id="overview-active-total" data-total="${totalDevices}">${activeDevices}/${totalDevices}</strong> thiết bị · Playbook: ${safetyState?.playbook_active ? "ĐANG KÍCH HOẠT" : "Sẵn sàng"}
            </div>
          </div>
        </div>

        <div class="command-foot">
          <span style="font-size:12.5px;color:var(--text-muted);">Tự động bật quạt hút, ngắt máy lạnh &amp; mở lối thoát hiểm khi vượt ngưỡng</span>
          <button type="button" id="overview-evacuate-btn" class="btn btn-danger-solid btn-sm">${ICONS.alert}<span>Kích hoạt sơ tán</span></button>
        </div>
      </section>

      <section class="panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:14px;">
        <div class="panel-header" style="margin-bottom:0;">
          <div class="panel-title">${ICONS.home}<span>Ngữ cảnh 1 chạm</span></div>
          <span class="pill live"><span class="dot"></span>3 phòng đồng bộ</span>
        </div>

        <div class="scene-stack" id="scene-grid">${sceneCardsHtml}</div>

        <div class="room-device-item" style="margin-top:auto;">
          <span style="font-size:12.5px;color:var(--text-muted);">Lịch Cron Edge kế tiếp</span>
          <span class="mono" style="font-size:12.5px;font-weight:700;color:var(--accent);">${nextSchedule ? `${escHtml(nextSchedule.time_hhmm)} · ${escHtml(nextSchedule.name)}` : "Chưa bật lịch"}</span>
        </div>
      </section>
    </div>

    <!-- 3 ROOM BENTO CARDS WITH INTERACTIVE iOS SWITCHES -->
    <div class="grid-3" style="margin-bottom:24px;">
      ${roomCards}
    </div>

    <!-- BENTO BOTTOM ROW (Schedules + Activity Logs) -->
    <div class="bento-bottom">
      <section class="panel" style="margin-bottom:0;">
        <div class="panel-header">
          <div class="panel-title">${ICONS.clock}<span>Lịch biểu tự động (Edge Cron)</span></div>
          <span class="pill mono">UTC+7</span>
        </div>
        <div class="schedule-list" id="schedule-list">
          ${schedulesHtml || `<div style="color:var(--text-dim);font-size:13px;">Chưa có lịch hẹn giờ.</div>`}
        </div>
        <form id="add-schedule-form" class="schedule-form">
          <input class="input" name="name" placeholder="Tên lịch (vd: Tắt đèn trưa)..." required />
          <select class="input" name="scene_slug">${sceneOptionsHtml}</select>
          <input class="input mono" type="time" name="time_hhmm" value="23:00" required />
          <select class="input" name="days_mask">
            <option value="daily">Hàng ngày</option>
            <option value="weekdays">Thứ 2 – Thứ 6</option>
            <option value="weekends">Cuối tuần</option>
          </select>
          <button type="submit" class="btn btn-primary btn-sm">Thêm</button>
        </form>
      </section>

      <section class="panel">
        <div class="panel-header">
          <div class="panel-title">${ICONS.database}<span>Nhật ký hoạt động gần đây</span></div>
          ${user.loai_tk === 1 ? `<a href="/admin" class="btn btn-sm">Xem toàn bộ</a>` : ""}
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Phòng</th>
                <th>Thiết bị</th>
                <th>Hành động</th>
                <th>Người thực hiện</th>
              </tr>
            </thead>
            <tbody>${logRows || `<tr><td colspan="5" style="text-align:center;color:var(--text-dim);">Chưa có nhật ký.</td></tr>`}</tbody>
          </table>
        </div>
      </section>
    </div>
  `;

  const scripts = `
  <script>
    (function initOverview() {
      document.getElementById('overview-evacuate-btn')?.addEventListener('click', () => {
        window.SMARTHOME_SAFETY?.triggerEvacuate('Kích hoạt sơ tán khẩn cấp từ trang Tổng quan');
      });

      window.addEventListener('smarthome:safety-update', (e) => {
        const st = e.detail;
        if (!st) return;
        const box = document.getElementById('overview-fusion-box');
        const lv = document.getElementById('overview-fusion-level');
        const rs = document.getElementById('overview-fusion-reason');
        const fill = document.getElementById('overview-gauge-fill');
        const ppmEl = document.getElementById('overview-gauge-ppm');
        const tempEl = document.getElementById('overview-temp-val');
        const rateEl = document.getElementById('overview-rate-val');
        const flameEl = document.getElementById('overview-flame-val');

        const isCrit = st.level === 'critical';
        const isWarn = st.level === 'warning';
        const gasVal = Math.round(st.gas_avg ?? st.gas ?? 248);

        if (box) {
          box.classList.toggle('alert', isCrit);
          box.classList.toggle('warning', isWarn);
        }
        if (lv) {
          lv.textContent = isCrit ? 'KHẨN CẤP · CRITICAL' : isWarn ? 'CẢNH BÁO SỚM' : 'AN TOÀN · NORMAL';
          lv.className = 'pill ' + (isCrit ? 'danger' : isWarn ? 'warning' : 'live');
        }
        if (rs) rs.textContent = st.reason || '';
        if (fill) {
          fill.setAttribute('stroke', isCrit ? '#ef4444' : isWarn ? '#f59e0b' : 'var(--accent)');
          fill.setAttribute('stroke-dashoffset', (219.9 * (1 - Math.min(1000, Math.max(0, gasVal)) / 1000)).toFixed(1));
        }
        if (ppmEl) ppmEl.textContent = String(gasVal);
        if (tempEl && typeof st.temp === 'number') tempEl.textContent = st.temp.toFixed(1) + '°C';
        if (rateEl && typeof st.temp_rate === 'number') {
          rateEl.textContent = (st.temp_rate >= 0 ? '+' : '') + st.temp_rate.toFixed(1) + '°C/p';
        }
        if (flameEl) {
          flameEl.textContent = st.flame ? 'CÓ LỬA' : 'An toàn';
          flameEl.style.color = st.flame ? 'var(--danger-text)' : 'var(--emerald-text)';
        }
      });

      document.querySelectorAll('.ios-switch[data-overview-dev]').forEach((sw) => {
        sw.addEventListener('click', async () => {
          const id = Number(sw.getAttribute('data-overview-dev'));
          const roomId = sw.getAttribute('data-room-id');
          const wasOn = sw.getAttribute('data-on') === 'true';
          const nextOn = !wasOn;
          const topic = sw.getAttribute('data-topic') || '';
          const cmd = sw.getAttribute(nextOn ? 'data-on-cmd' : 'data-off-cmd') || '';
          const stateText = sw.getAttribute(nextOn ? 'data-on-state' : 'data-off-state') || (nextOn ? 'Hoạt Động' : 'Tắt');
          const actionText = sw.getAttribute(nextOn ? 'data-on-act' : 'data-off-act') || stateText;

          sw.setAttribute('disabled', 'disabled');
          try {
            window.SMARTHOME_MQTT?.publish(topic, cmd);
            const res = await fetch('/api/devices/' + id + '/status', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ trangthai: stateText, hanhdong: actionText })
            });
            const data = await res.json();
            if (data.ok) {
              sw.setAttribute('data-on', String(nextOn));
              sw.setAttribute('aria-checked', String(nextOn));
              const stEl = document.querySelector('[data-room-dev-state="' + id + '"]');
              if (stEl) {
                stEl.textContent = stateText;
                stEl.style.color = nextOn ? 'var(--emerald-text)' : 'var(--text-muted)';
              }
              const cntEl = document.querySelector('[data-room-count="' + roomId + '"]');
              if (cntEl) {
                const roomActive = document.querySelectorAll('.ios-switch[data-room-id="' + roomId + '"][data-on="true"], [data-static-dev][data-room-id="' + roomId + '"][data-on="true"]').length;
                const roomTotal = Number(cntEl.getAttribute('data-total') || document.querySelectorAll('.ios-switch[data-room-id="' + roomId + '"], [data-static-dev][data-room-id="' + roomId + '"]').length);
                cntEl.textContent = roomActive + '/' + roomTotal + ' thiết bị đang bật';
              }
              const totalEl = document.getElementById('overview-active-total');
              if (totalEl) {
                const allActive = document.querySelectorAll('.ios-switch[data-overview-dev][data-on="true"], [data-static-dev][data-on="true"]').length;
                const allTotal = Number(totalEl.getAttribute('data-total') || 0);
                totalEl.textContent = allActive + '/' + allTotal;
              }
              window.SMARTHOME.toast(actionText + ' thành công', 'ok');
            } else {
              window.SMARTHOME.toast(data.error || 'Lỗi cập nhật thiết bị', 'error');
            }
          } catch {
            window.SMARTHOME.toast('Lỗi kết nối máy chủ.', 'error');
          } finally {
            sw.removeAttribute('disabled');
          }
        });
      });

      document.querySelectorAll('.scene-card').forEach((card) => {
        card.addEventListener('click', async () => {
          const slug = card.getAttribute('data-scene-slug');
          const name = card.getAttribute('data-scene-name') || slug;
          card.setAttribute('disabled', 'disabled');
          try {
            const res = await fetch('/api/scenes/' + encodeURIComponent(slug) + '/activate', { method: 'POST' });
            const data = await res.json();
            if (!data.ok) {
              window.SMARTHOME.toast(data.error || 'Không thể kích hoạt ngữ cảnh', 'error');
              return;
            }
            if (Array.isArray(data.commands)) {
              data.commands.forEach((c) => window.SMARTHOME_MQTT?.publish(c.topic, c.cmd));
            }
            document.querySelectorAll('.scene-card').forEach((el) => el.classList.remove('active-scene'));
            card.classList.add('active-scene');
            window.SMARTHOME.toast('Đã kích hoạt ngữ cảnh "' + name + '" (' + (data.updatedCount || 0) + ' thiết bị)', 'ok');
            setTimeout(() => location.reload(), 650);
          } catch {
            window.SMARTHOME.toast('Lỗi kết nối máy chủ.', 'error');
          } finally {
            card.removeAttribute('disabled');
          }
        });
      });

      document.getElementById('add-schedule-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const res = await fetch('/api/schedules', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: fd.get('name'),
            scene_slug: fd.get('scene_slug'),
            time_hhmm: fd.get('time_hhmm'),
            days_mask: fd.get('days_mask')
          })
        });
        const data = await res.json();
        if (data.ok) {
          window.SMARTHOME.toast('Đã thêm lịch tự động mới', 'ok');
          setTimeout(() => location.reload(), 400);
        } else {
          window.SMARTHOME.toast(data.error || 'Không thể tạo lịch', 'error');
        }
      });

      window.__toggleSchedule = async (id, enabled) => {
        const res = await fetch('/api/schedules/' + id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ enabled: Boolean(enabled) })
        });
        const data = await res.json();
        if (data.ok) location.reload();
        else window.SMARTHOME.toast(data.error || 'Không có quyền thao tác', 'error');
      };

      window.__runSchedule = async (id) => {
        const res = await fetch('/api/schedules/' + id, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ run_now: true })
        });
        const data = await res.json();
        if (data.ok) {
          if (Array.isArray(data.commands)) {
            data.commands.forEach((c) => window.SMARTHOME_MQTT?.publish(c.topic, c.cmd));
          }
          window.SMARTHOME.toast('Đã chạy lịch hẹn giờ ngay!', 'ok');
          setTimeout(() => location.reload(), 650);
        } else {
          window.SMARTHOME.toast(data.error || 'Không có quyền thao tác', 'error');
        }
      };

      window.__delSchedule = async (id) => {
        const res = await fetch('/api/schedules/' + id, { method: 'DELETE' });
        const data = await res.json();
        if (data.ok) {
          window.SMARTHOME.toast('Đã xóa lịch #' + id, 'ok');
          location.reload();
        } else {
          window.SMARTHOME.toast(data.error || 'Không có quyền thao tác', 'error');
        }
      };
    })();
  </script>`;

  return renderShell({
    title: "Tổng quan",
    activeNav: "overview",
    user,
    safetyState,
    mqttConfig,
    body,
    scripts,
  });
}

interface RoomPageProps {
  user: SessionUser;
  room: { id_phong: number; tenphong: string; slug: string };
  devices: DeviceRow[];
  sensors: Record<string, number | null>;
  history: Record<string, SensorPoint[]>;
  safetyState?: SafetyStateRow;
  mqttConfig?: BrowserMqttConfig;
}

export function renderRoomPage(props: RoomPageProps): string {
  const { user, room, devices, sensors, history, safetyState, mqttConfig } = props;
  const activeNav = room.slug as "living-room" | "bedroom" | "kitchen";
  const defaultTopic =
    room.id_phong === 1 ? "ANUBIS_IOT/PHONGKHACH" : room.id_phong === 2 ? "ANUBIS_IOT/PHONGNGU" : "ANUBIS_IOT/PHONGBEP";
  const mqttTopic = rewriteTopicPrefix(defaultTopic, mqttConfig?.prefix);

  // Device ID map matching legacy firmware & D1 seed
  const deviceIds =
    room.id_phong === 1
      ? { den: 6, maylanh: 3, quat: 13, rem: 14, cua: 4 }
      : room.id_phong === 2
      ? { den: 9, maylanh: 8, quat: 15, rem: 16, cua: null }
      : { den: 10, maylanh: 11, quat: 17, rem: null, cua: null };

  const getDeviceStatus = (id: number | null) => {
    if (!id) return "N/A";
    return devices.find((d) => d.id_thietbi === id)?.trangthai ?? "Tắt";
  };

  const isOn = (st: string) => st.toLowerCase().includes("hoạt") || st.toLowerCase().includes("mở");

  const denStatus = getDeviceStatus(deviceIds.den);
  const quatStatus = getDeviceStatus(deviceIds.quat);
  const mlStatus = getDeviceStatus(deviceIds.maylanh);
  const remStatus = deviceIds.rem ? getDeviceStatus(deviceIds.rem) : null;

  const initTemp = sensors.NhietDo ?? 29.0;
  const initHumi = sensors.DoAm ?? 64.0;
  const initGas = sensors.Gas ?? 250;

  const extraHead = `
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
  `;

  const initLevel = safetyState?.level ?? (initGas > 600 ? "critical" : initGas >= 350 ? "warning" : "normal");
  const initGasAvg = safetyState ? Math.round(safetyState.gas_avg) : initGas;
  const initRate = safetyState ? Number(safetyState.temp_rate) : 0;
  const initFlame = safetyState?.flame ?? 0;

  const body = `
    <div id="gas-alert-banner" class="alert-banner ${room.id_phong === 3 && initLevel === "critical" ? "visible" : ""}">
      <div class="alert-banner-left">
        ${ICONS.alert}
        <div>
          <strong style="font-size:15px;" id="room-alert-title">${escHtml(safetyState?.reason ?? "CẢNH BÁO KHẨN: Nồng độ khí gas vượt ngưỡng!")}</strong>
          <div style="font-size:13px;opacity:0.9;">Đã bật Quạt hút Bếp, ngắt Máy lạnh &amp; kích hoạt Playbook thoát hiểm liên phòng.</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        ${room.id_phong === 3 ? `<button type="button" id="stop-gas-sim-btn" class="btn btn-sm btn-success">Khôi phục &amp; tắt giả lập</button>` : ""}
      </div>
    </div>

    <div class="page-head">
      <div>
        <h1>${escHtml(room.tenphong)}</h1>
        <p class="page-sub">Topic MQTT: <span class="mono">${mqttTopic}</span> · Dữ liệu đồng bộ tự động với D1</p>
      </div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <span id="mqtt-badge" class="pill"><span class="dot"></span><span id="mqtt-status-text">Đang kết nối MQTT...</span></span>
        ${
          room.id_phong === 1
            ? `<button type="button" id="toggle-auto-btn" class="btn">Chế độ: Thủ công</button>`
            : ""
        }
        ${
          room.id_phong === 3
            ? `<button type="button" id="sim-noise-btn" class="btn" title="Tạo 1 xung gas ngắn lúc bật bếp (1 chu kỳ) để chứng minh bộ lọc chống báo động giả">${ICONS.alert}<span>Test nhiễu nấu ăn (1 xung)</span></button>
               <button type="button" id="sim-flame-btn" class="btn btn-danger" title="Kích hoạt cảm biến lửa quang học KY-026">${ICONS.flame}<span>Lửa KY-026: TẮT</span></button>
               <button type="button" id="sim-gas-btn" class="btn btn-danger-solid">${ICONS.flame}<span>Mô phỏng Cháy / Rò rỉ Gas</span></button>`
            : ""
        }
      </div>
    </div>

    <div class="metrics-strip">
      <div class="metric-box" id="temp-box">
        <div class="metric-label"><span>Nhiệt độ hiện tại</span>${ICONS.thermometer}</div>
        <div class="metric-value mono" style="color:var(--amber);" id="val-temp">${initTemp}°C</div>
        <div class="metric-foot">Pre-alarm ≥ 38°C · ΔT/Δt ≥ +3°C/p</div>
      </div>
      <div class="metric-box" id="humi-box">
        <div class="metric-label"><span>Độ ẩm không khí</span>${ICONS.droplet}</div>
        <div class="metric-value mono" style="color:var(--accent);" id="val-humi">${initHumi}%</div>
        <div class="metric-foot">Không hú còi giả khi hơi nước &gt; 80%</div>
      </div>
      ${
        room.id_phong === 3
          ? `<div class="metric-box ${initLevel === "critical" ? "alert" : initLevel === "warning" ? "warning" : ""}" id="gas-box">
               <div class="metric-label"><span>Khí Gas &amp; MA6</span>${ICONS.alert}</div>
               <div class="metric-value mono" id="val-gas" style="color:${initLevel === "critical" ? "var(--danger-text)" : initLevel === "warning" ? "var(--amber-text)" : "var(--emerald-text)"};">${initGas} ppm</div>
               <div class="gas-meter-track"><div class="gas-meter-fill" id="gas-meter-fill" style="width:${Math.min(100, Math.round(initGasAvg / 10))}%;"></div></div>
               <div class="metric-foot mono" id="gas-state-text">TB MA6: ${initGasAvg} ppm · Nhả &lt; 450 ppm</div>
             </div>
             <div class="metric-box ${initLevel === "critical" ? "alert" : initLevel === "warning" ? "warning" : ""}" id="fusion-box">
               <div class="metric-label"><span>Sensor Fusion (3 cấp)</span><span id="fusion-pill" class="pill ${initLevel === "critical" ? "danger" : initLevel === "warning" ? "warning" : "live"}" style="padding:2px 8px;font-size:11px;">${initLevel.toUpperCase()}</span></div>
               <div class="fusion-grid mono" style="font-size:12px;">
                 <div class="fusion-cell">ΔT/Δt: <strong id="val-rate">${initRate >= 0 ? "+" : ""}${initRate.toFixed(1)}°C/p</strong></div>
                 <div class="fusion-cell">KY-026: <strong id="val-flame">${initFlame ? "CÓ LỬA" : "An toàn"}</strong></div>
               </div>
               <div class="metric-foot" id="fusion-reason">${escHtml(safetyState?.reason ?? "Chờ mẫu cảm biến")} (${safetyState?.consecutive_high ?? 0}/3 chu kỳ)</div>
             </div>`
          : ""
      }
      ${
        room.id_phong === 1
          ? `<div class="metric-box">
               <div class="metric-label"><span>Cảm biến chuyển động PIR</span>${ICONS.motion}</div>
               <div class="metric-value" style="font-size:20px;" id="val-pir">Có người</div>
               <div class="metric-foot">Tự động bật đèn khi bật AutoMode</div>
             </div>`
          : ""
      }
    </div>

    <div class="grid-2">
      <div class="panel" style="display:flex;flex-direction:column;gap:18px;">
        <div class="panel-header" style="margin-bottom:0;">
          <div class="panel-title">${ICONS.cpu}<span>Điều khiển thiết bị</span></div>
        </div>

        <div class="device-list">
          <div class="device-row">
            <div class="device-info">
              <span class="device-icon">${ICONS.bulb}</span>
              <div>
                <div class="device-name">Đèn chiếu sáng</div>
                <div class="device-state ${isOn(denStatus) ? "on" : "off"}" id="st-den">${escHtml(denStatus)}</div>
              </div>
            </div>
            <div class="device-actions">
              <button type="button" id="sw-den" class="ios-switch room-switch" role="switch" aria-checked="${isOn(denStatus)}" aria-label="Đèn chiếu sáng" data-on="${isOn(denStatus)}" data-key="den" data-id="${deviceIds.den}" data-on-state="Hoạt Động" data-off-state="Tắt" data-on-cmd="BATDEN" data-off-cmd="TATDEN" data-on-action="Bật đèn" data-off-action="Tắt đèn"></button>
            </div>
          </div>

          <div class="device-row">
            <div class="device-info">
              <span class="device-icon">${ICONS.fan}</span>
              <div>
                <div class="device-name">Quạt thông gió</div>
                <div class="device-state ${isOn(quatStatus) ? "on" : "off"}" id="st-quat">${escHtml(quatStatus)}</div>
              </div>
            </div>
            <div class="device-actions">
              <button type="button" id="sw-quat" class="ios-switch room-switch" role="switch" aria-checked="${isOn(quatStatus)}" aria-label="Quạt thông gió" data-on="${isOn(quatStatus)}" data-key="quat" data-id="${deviceIds.quat}" data-on-state="Hoạt Động" data-off-state="Tắt" data-on-cmd="BATQUAT" data-off-cmd="TATQUAT" data-on-action="Bật quạt" data-off-action="Tắt quạt"></button>
            </div>
          </div>

          <div class="device-row">
            <div class="device-info">
              <span class="device-icon">${ICONS.snow}</span>
              <div>
                <div class="device-name">Máy lạnh</div>
                <div class="device-state ${isOn(mlStatus) ? "on" : "off"}" id="st-maylanh">${escHtml(mlStatus)}</div>
              </div>
            </div>
            <div class="device-actions">
              <button type="button" id="sw-maylanh" class="ios-switch room-switch" role="switch" aria-checked="${isOn(mlStatus)}" aria-label="Máy lạnh" data-on="${isOn(mlStatus)}" data-key="maylanh" data-id="${deviceIds.maylanh}" data-on-state="Hoạt Động" data-off-state="Tắt" data-on-cmd="BATMAYLANH" data-off-cmd="TATMAYLANH" data-on-action="Bật máy lạnh" data-off-action="Tắt máy lạnh"></button>
            </div>
          </div>

          ${
            deviceIds.rem && remStatus
              ? `<div class="device-row">
                   <div class="device-info">
                     <span class="device-icon">${ICONS.curtain}</span>
                     <div>
                       <div class="device-name">Rèm cửa tự động</div>
                       <div class="device-state ${isOn(remStatus) ? "on" : "off"}" id="st-rem">${escHtml(remStatus)}</div>
                     </div>
                   </div>
                   <div class="device-actions">
                     <button type="button" id="sw-rem" class="ios-switch room-switch" role="switch" aria-checked="${isOn(remStatus)}" aria-label="Rèm cửa tự động" data-on="${isOn(remStatus)}" data-key="rem" data-id="${deviceIds.rem}" data-on-state="Mở" data-off-state="Đóng" data-on-cmd="MOREM" data-off-cmd="DONGREM" data-on-action="Mở rèm cửa" data-off-action="Đóng rèm cửa"></button>
                   </div>
                 </div>`
              : ""
          }
        </div>

        ${
          room.id_phong === 1
            ? `<div style="border-top:1px solid var(--border);padding-top:16px;">
                 <div class="panel-title" style="margin-bottom:10px;">${ICONS.lock}<span>Keypad mở cửa</span></div>
                 <div style="display:flex;gap:8px;">
                   <input type="password" id="door-pass" class="input mono" placeholder="Nhập mã (demo: 1234)" />
                   <button type="button" id="door-open-btn" class="btn btn-primary" style="white-space:nowrap;">Mở cửa</button>
                 </div>
                 <div id="door-msg" style="font-size:13px;color:var(--text-muted);margin-top:8px;">Mã mở cửa mặc định: <span class="mono">1234</span></div>
               </div>`
            : ""
        }
      </div>

      <div class="charts-stack">
        ${
          room.id_phong === 3
            ? `<section class="chart-box">
                 <div class="panel-header">
                   <div class="panel-title">${ICONS.alert}<span>Biểu đồ nồng độ Khí Gas (ppm)</span></div>
                   <span class="mono" style="font-size:12.5px;color:var(--danger-text);">Ngưỡng đỏ: 600 ppm</span>
                 </div>
                 <div class="chart-canvas-wrap"><canvas id="gasChart"></canvas></div>
               </section>`
            : ""
        }
        <section class="chart-box">
          <div class="panel-header">
            <div class="panel-title">${ICONS.thermometer}<span>Biểu đồ Nhiệt độ (°C)</span></div>
            <span class="mono" style="font-size:12.5px;color:var(--amber-text);">Ngưỡng cảnh báo: 40°C</span>
          </div>
          <div class="chart-canvas-wrap"><canvas id="tempChart"></canvas></div>
        </section>
        <section class="chart-box">
          <div class="panel-header">
            <div class="panel-title">${ICONS.droplet}<span>Biểu đồ Độ ẩm (%)</span></div>
            <span class="mono" style="font-size:12.5px;color:var(--accent);">Ngưỡng cảnh báo: 80%</span>
          </div>
          <div class="chart-canvas-wrap"><canvas id="humiChart"></canvas></div>
        </section>
      </div>
    </div>
  `;

  const suffix = room.id_phong === 1 ? "PHONGKHACH" : room.id_phong === 2 ? "PHONGNGU" : "PHONGBEP";
  const scripts = `
  <script>
    (function initRoom() {
      const ROOM_ID = ${room.id_phong};
      const TOPIC = ${JSON.stringify(mqttTopic)};
      const CMD_SUFFIX = ${JSON.stringify(suffix)};
      const INIT_HISTORY = ${JSON.stringify(history)};
      let autoMode = false;
      let gasLeakSim = false;
      let flameSim = false;
      let noiseSpikeRemaining = 0;
      let lastMqttAt = 0;
      let lastTemp = ${Number(initTemp)};
      let lastHumi = ${Number(initHumi)};
      let lastGas = ${Number(initGas)};

      // ===== Chart.js setup + Dynamic Light/Dark Sync =====
      function getChartTokens() {
        const cs = getComputedStyle(document.documentElement);
        return {
          text: cs.getPropertyValue('--chart-text').trim() || '#4b6b6c',
          grid: cs.getPropertyValue('--chart-grid').trim() || 'rgba(15,41,42,0.10)',
          accent: cs.getPropertyValue('--accent').trim() || '#0d9488',
          amber: cs.getPropertyValue('--amber').trim() || '#d97706',
          emerald: cs.getPropertyValue('--emerald').trim() || '#059669'
        };
      }
      const initTokens = getChartTokens();
      Chart.defaults.color = initTokens.text;
      Chart.defaults.borderColor = initTokens.grid;
      Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";

      function buildLineChart(canvasId, label, color, minY, maxY, threshold, initialPoints) {
        const el = document.getElementById(canvasId);
        if (!el) return null;
        const labels = (initialPoints || []).map(p => (p.thoigian || '').slice(11, 19) || new Date().toLocaleTimeString('vi-VN', { hour12: false }));
        const data = (initialPoints || []).map(p => Number(p.giatri));
        const thresholdLine = data.map(() => threshold);

        return new Chart(el.getContext('2d'), {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label,
                data,
                borderColor: color,
                backgroundColor: color + '26',
                borderWidth: 2.2,
                tension: 0.32,
                fill: true,
                pointRadius: 3,
                pointHoverRadius: 5
              },
              {
                label: 'Ngưỡng (' + threshold + ')',
                data: thresholdLine,
                borderColor: 'rgba(239,68,68,0.65)',
                borderWidth: 1.4,
                borderDash: [6, 5],
                pointRadius: 0,
                fill: false
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 350 },
            interaction: { intersect: false, mode: 'index' },
            plugins: {
              legend: { labels: { boxWidth: 12, usePointStyle: true } }
            },
            scales: {
              x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
              y: { min: minY, max: maxY }
            }
          }
        });
      }

      const tempChart = buildLineChart('tempChart', 'Nhiệt độ (°C)', initTokens.amber, 10, 60, 40, INIT_HISTORY.NhietDo);
      const humiChart = buildLineChart('humiChart', 'Độ ẩm (%)', initTokens.accent, 20, 100, 80, INIT_HISTORY.DoAm);
      const gasChart = buildLineChart('gasChart', 'Khí Gas (ppm)', initTokens.emerald, 0, 1000, 600, INIT_HISTORY.Gas);

      window.addEventListener('anubis:theme-change', () => {
        const t = getChartTokens();
        Chart.defaults.color = t.text;
        Chart.defaults.borderColor = t.grid;
        [tempChart, humiChart, gasChart].forEach((ch) => {
          if (!ch) return;
          if (ch.options.scales?.x?.ticks) ch.options.scales.x.ticks.color = t.text;
          if (ch.options.scales?.y?.ticks) ch.options.scales.y.ticks.color = t.text;
          if (ch.options.scales?.y?.grid) ch.options.scales.y.grid.color = t.grid;
          if (ch.options.plugins?.legend?.labels) ch.options.plugins.legend.labels.color = t.text;
        });
        if (tempChart) {
          tempChart.data.datasets[0].borderColor = t.amber;
          tempChart.data.datasets[0].backgroundColor = t.amber + '26';
          tempChart.update();
        }
        if (humiChart) {
          humiChart.data.datasets[0].borderColor = t.accent;
          humiChart.data.datasets[0].backgroundColor = t.accent + '26';
          humiChart.update();
        }
        if (gasChart) {
          const stLevel = window.SMARTHOME_SAFETY?.getState()?.level || 'normal';
          if (stLevel === 'normal') {
            gasChart.data.datasets[0].borderColor = t.emerald;
            gasChart.data.datasets[0].backgroundColor = t.emerald + '26';
          }
          gasChart.update();
        }
      });

      function pushPoint(chart, value, threshold) {
        if (!chart) return;
        const nowLabel = new Date().toLocaleTimeString('vi-VN', { hour12: false });
        chart.data.labels.push(nowLabel);
        chart.data.datasets[0].data.push(value);
        chart.data.datasets[1].data.push(threshold);
        if (chart.data.labels.length > 20) {
          chart.data.labels.shift();
          chart.data.datasets[0].data.shift();
          chart.data.datasets[1].data.shift();
        }
        chart.update();
      }

      function updateKitchenFusionUI(st) {
        if (ROOM_ID !== 3 || !st) return;
        const gasValEl = document.getElementById('val-gas');
        const gasFillEl = document.getElementById('gas-meter-fill');
        const gasBox = document.getElementById('gas-box');
        const gasText = document.getElementById('gas-state-text');
        const fusionBox = document.getElementById('fusion-box');
        const fusionPill = document.getElementById('fusion-pill');
        const rateEl = document.getElementById('val-rate');
        const flameEl = document.getElementById('val-flame');
        const reasonEl = document.getElementById('fusion-reason');
        const banner = document.getElementById('gas-alert-banner');
        const bannerTitle = document.getElementById('room-alert-title');

        const isCrit = st.level === 'critical';
        const isWarn = st.level === 'warning';
        const color = isCrit ? 'var(--danger-text)' : isWarn ? 'var(--amber-text)' : 'var(--emerald-text)';

        if (gasValEl) {
          gasValEl.textContent = Math.round(st.gas || 0) + ' ppm';
          gasValEl.style.color = color;
        }
        if (gasFillEl) {
          gasFillEl.style.width = Math.min(100, Math.round((st.gas_avg || 0) / 10)) + '%';
          gasFillEl.style.background = isCrit ? 'var(--danger)' : isWarn ? 'var(--amber)' : 'var(--emerald)';
        }
        if (gasBox) {
          gasBox.classList.toggle('alert', isCrit);
          gasBox.classList.toggle('warning', isWarn);
        }
        if (fusionBox) {
          fusionBox.classList.toggle('alert', isCrit);
          fusionBox.classList.toggle('warning', isWarn);
        }
        if (gasText) {
          gasText.textContent = 'TB MA6: ' + Math.round(st.gas_avg || 0) + ' ppm · Nhả < 450 ppm';
        }
        if (fusionPill) {
          fusionPill.className = 'pill ' + (isCrit ? 'danger' : isWarn ? 'warning' : 'live');
          fusionPill.textContent = (st.level || 'normal').toUpperCase();
        }
        if (rateEl) {
          const dt = Number(st.temp_rate || 0);
          rateEl.textContent = (dt >= 0 ? '+' : '') + dt.toFixed(1) + '°C/p';
        }
        if (flameEl) {
          flameEl.textContent = st.flame ? 'CÓ LỬA' : 'An toàn';
          flameEl.style.color = st.flame ? 'var(--danger-text)' : 'var(--emerald-text)';
        }
        if (reasonEl) {
          reasonEl.textContent = (st.reason || '') + ' (' + (st.consecutive_high || 0) + '/3 chu kỳ)';
        }
        if (banner) banner.classList.toggle('visible', isCrit);
        if (bannerTitle) bannerTitle.textContent = st.reason || 'Cảnh báo cháy khẩn cấp!';
        if (gasChart) {
          const em = getChartTokens().emerald;
          gasChart.data.datasets[0].borderColor = isCrit ? '#ef4444' : isWarn ? '#f59e0b' : em;
          gasChart.data.datasets[0].backgroundColor = isCrit ? 'rgba(239,68,68,0.22)' : isWarn ? 'rgba(245,158,11,0.18)' : (em + '26');
        }
      }

      async function applySensorData(data, forceSync) {
        if (typeof data.temp === 'number') {
          lastTemp = data.temp;
          const el = document.getElementById('val-temp');
          if (el) el.textContent = data.temp.toFixed(1) + '°C';
          pushPoint(tempChart, data.temp, 40);
        }
        if (typeof data.humi === 'number') {
          lastHumi = data.humi;
          const el = document.getElementById('val-humi');
          if (el) el.textContent = data.humi.toFixed(1) + '%';
          pushPoint(humiChart, data.humi, 80);
        }
        if (typeof data.pir === 'string') {
          const el = document.getElementById('val-pir');
          if (el) el.textContent = data.pir === 'CoNguoi' ? 'Có người' : 'Không có người';
        }
        if (typeof data.gas === 'number' && ROOM_ID === 3) {
          lastGas = data.gas;
          pushPoint(gasChart, Math.round(data.gas), 600);
          if (window.SMARTHOME_SAFETY) {
            const st = await window.SMARTHOME_SAFETY.ingestKitchenTelemetry(data, Boolean(forceSync));
            updateKitchenFusionUI(st);
          }
        }
      }

      function setDeviceDomState(key, stateText) {
        const on = stateText.toLowerCase().includes('hoạt') || stateText.toLowerCase().includes('mở');
        const stEl = document.getElementById('st-' + key);
        if (stEl) {
          stEl.textContent = stateText;
          stEl.className = 'device-state ' + (on ? 'on' : 'off');
        }
        const swEl = document.getElementById('sw-' + key);
        if (swEl) {
          swEl.setAttribute('data-on', String(on));
          swEl.setAttribute('aria-checked', String(on));
        }
      }

      // ===== Shared MQTT WebSocket integration =====
      const mqttBadge = document.getElementById('mqtt-badge');
      const mqttStatusText = document.getElementById('mqtt-status-text');
      function setMqttBadge(ok, text) {
        if (!mqttBadge || !mqttStatusText) return;
        mqttBadge.className = 'pill ' + (ok ? 'live' : '');
        mqttStatusText.textContent = text;
      }

      if (window.SMARTHOME_MQTT) {
        window.SMARTHOME_MQTT.onStatus(setMqttBadge);
        window.SMARTHOME_MQTT.subscribeTopic(TOPIC, (payloadString) => {
          if (!payloadString || !payloadString.trim().startsWith('{')) return;
          try {
            const parsed = JSON.parse(payloadString);
            if (parsed && typeof parsed === 'object') {
              lastMqttAt = Date.now();
              setMqttBadge(true, 'ESP32 MQTT Live');
              applySensorData(parsed, false);
            }
          } catch {}
        });
      }

      function sendMqttCommand(cmd) {
        window.SMARTHOME_MQTT?.publish(TOPIC, cmd);
      }

      window.addEventListener('smarthome:safety-update', (e) => {
        if (ROOM_ID === 3 && e.detail) updateKitchenFusionUI(e.detail);
      });

      window.addEventListener('smarthome:playbook-applied', () => {
        if (ROOM_ID === 3) {
          setDeviceDomState('quat', 'Hoạt Động');
          setDeviceDomState('maylanh', 'Tắt');
        } else if (ROOM_ID === 1) {
          setDeviceDomState('maylanh', 'Tắt');
          setDeviceDomState('rem', 'Mở');
          const msgEl = document.getElementById('door-msg');
          if (msgEl) {
            msgEl.textContent = 'Cửa chính đã TỰ ĐỘNG MỞ theo Playbook sơ tán khẩn cấp!';
            msgEl.style.color = 'var(--danger-text)';
          }
        } else if (ROOM_ID === 2) {
          setDeviceDomState('maylanh', 'Tắt');
          setDeviceDomState('rem', 'Mở');
        }
      });

      // ===== Built-in 24/7 Live Demo Simulator =====
      setInterval(() => {
        if (!window.SMARTHOME.simMode) return;
        if (Date.now() - lastMqttAt < 4500) return;

        let nextTemp = Number((lastTemp + (Math.random() - 0.5) * 0.6).toFixed(1));
        let clampedTemp = Math.min(37.5, Math.max(23.5, nextTemp));
        let nextHumi = Number((lastHumi + (Math.random() - 0.5) * 1.4).toFixed(1));
        let clampedHumi = Math.min(77.0, Math.max(50.0, nextHumi));

        const payload = { temp: clampedTemp, humi: clampedHumi };
        if (ROOM_ID === 1) {
          payload.pir = Math.random() > 0.3 ? 'CoNguoi' : 'KoCo';
        }
        if (ROOM_ID === 3) {
          if (gasLeakSim) {
            payload.temp = Number(Math.min(54.0, Math.max(38.0, lastTemp + 2.2)).toFixed(1));
            payload.gas = Math.round(730 + Math.random() * 140);
          } else if (noiseSpikeRemaining > 0) {
            noiseSpikeRemaining -= 1;
            payload.humi = 86.4;
            payload.gas = 685;
            payload.gas_avg = 615;
            payload.temp = 33.4;
          } else {
            const nextGas = Math.round(lastGas > 500 ? 255 : lastGas + (Math.random() - 0.5) * 24);
            payload.gas = Math.min(335, Math.max(210, nextGas));
          }
          payload.flame = flameSim ? 1 : 0;
        }
        applySensorData(payload, false);
      }, 2500);

      // ===== Tactile Switch Device Controls =====
      document.querySelectorAll('.room-switch').forEach((sw) => {
        sw.addEventListener('click', async () => {
          if (ROOM_ID === 1 && autoMode) {
            window.SMARTHOME.toast('Vui lòng tắt Chế độ Tự động để điều khiển thủ công.', 'error');
            return;
          }
          const wasOn = sw.getAttribute('data-on') === 'true';
          const nextOn = !wasOn;
          const id = Number(sw.dataset.id);
          const key = sw.dataset.key;
          const state = nextOn ? sw.dataset.onState : sw.dataset.offState;
          const action = nextOn ? sw.dataset.onAction : sw.dataset.offAction;
          const cmd = (nextOn ? sw.dataset.onCmd : sw.dataset.offCmd) + CMD_SUFFIX;

          sw.setAttribute('disabled', 'disabled');
          try {
            sendMqttCommand(cmd);
            const res = await fetch('/api/devices/' + id + '/status', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ trangthai: state, hanhdong: action })
            });
            const data = await res.json();
            if (data.ok) {
              setDeviceDomState(key, state);
              window.SMARTHOME.toast(action + ' thành công', 'ok');
            } else {
              window.SMARTHOME.toast(data.error || 'Lỗi cập nhật thiết bị', 'error');
            }
          } catch {
            window.SMARTHOME.toast('Lỗi kết nối máy chủ.', 'error');
          } finally {
            sw.removeAttribute('disabled');
          }
        });
      });

      // ===== AutoMode (Living Room) =====
      document.getElementById('toggle-auto-btn')?.addEventListener('click', (e) => {
        autoMode = !autoMode;
        e.currentTarget.textContent = 'Chế độ: ' + (autoMode ? 'Tự động' : 'Thủ công');
        e.currentTarget.classList.toggle('btn-primary', autoMode);
        sendMqttCommand(autoMode ? 'AutoMode_ON' : 'AutoMode_OFF');
        window.SMARTHOME.toast(autoMode ? 'Đã bật Chế độ Tự động' : 'Đã chuyển sang Thủ công', 'ok');
      });

      // ===== Keypad Door (Living Room) =====
      document.getElementById('door-open-btn')?.addEventListener('click', async () => {
        const pwdInput = document.getElementById('door-pass');
        const msgEl = document.getElementById('door-msg');
        const password = (pwdInput?.value || '').trim();
        if (!password) {
          msgEl.textContent = 'Vui lòng nhập mật khẩu cửa.';
          msgEl.style.color = 'var(--danger-text)';
          return;
        }
        const res = await fetch('/api/door/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password, phong_id: 1 })
        });
        const data = await res.json();
        if (data.success) {
          sendMqttCommand('MOCUAPHONGKHACH');
          msgEl.textContent = 'Mở cửa thành công!';
          msgEl.style.color = 'var(--emerald-text)';
          window.SMARTHOME.toast('Mở cửa phòng khách thành công', 'ok');
        } else {
          msgEl.textContent = data.message || 'Mật khẩu không đúng.';
          msgEl.style.color = 'var(--danger-text)';
          window.SMARTHOME.toast('Sai mật khẩu cửa', 'error');
        }
      });

      // ===== Sensor Fusion Simulations (Kitchen) =====
      function syncSimButtons() {
        const gasBtn = document.getElementById('sim-gas-btn');
        if (gasBtn) {
          gasBtn.innerHTML = gasLeakSim
            ? '${ICONS.alert}<span>Đang mô phỏng Cháy · Bấm để dừng</span>'
            : '${ICONS.flame}<span>Mô phỏng Cháy / Rò rỉ Gas</span>';
        }
        const flameBtn = document.getElementById('sim-flame-btn');
        if (flameBtn) {
          flameBtn.innerHTML = flameSim
            ? '${ICONS.alert}<span>Lửa KY-026: CÓ LỬA</span>'
            : '${ICONS.flame}<span>Lửa KY-026: TẮT</span>';
        }
      }

      function setGasLeakMode(active) {
        gasLeakSim = active;
        if (!active) flameSim = false;
        syncSimButtons();
        if (active) {
          window.SMARTHOME_SAFETY?.resetLocalBuffer();
          applySensorData({ temp: Number((lastTemp + 4.8).toFixed(1)), humi: lastHumi, gas: 785, gas_avg: 740, temp_rate: 4.5, flame: flameSim ? 1 : 0 }, true);
          window.SMARTHOME.toast('Đã kích hoạt mô phỏng cháy & Playbook sơ tán liên phòng!', 'error');
        } else {
          window.SMARTHOME_SAFETY?.acknowledgeEmergency('reset');
          applySensorData({ temp: 31.2, humi: 59.0, gas: 248, gas_avg: 248, temp_rate: 0, flame: 0 }, true);
        }
      }

      document.getElementById('sim-noise-btn')?.addEventListener('click', () => {
        noiseSpikeRemaining = 1;
        window.SMARTHOME_SAFETY?.resetLocalBuffer();
        applySensorData({ temp: 33.4, humi: 86.4, gas: 685, gas_avg: 615, temp_rate: 0.5, flame: 0 }, true);
        window.SMARTHOME.toast('Đã bắn 1 xung nhiễu nấu ăn (86% ẩm, 685 ppm): chỉ vào Pre-alarm, không hú còi giả!', 'ok');
      });

      document.getElementById('sim-flame-btn')?.addEventListener('click', () => {
        flameSim = !flameSim;
        syncSimButtons();
        if (flameSim) {
          applySensorData({ temp: 41.5, humi: lastHumi, gas: 490, gas_avg: 480, temp_rate: 3.4, flame: 1 }, true);
        } else if (!gasLeakSim) {
          window.SMARTHOME_SAFETY?.acknowledgeEmergency('reset');
        }
      });

      document.getElementById('sim-gas-btn')?.addEventListener('click', () => setGasLeakMode(!gasLeakSim));
      document.getElementById('stop-gas-sim-btn')?.addEventListener('click', () => setGasLeakMode(false));

      window.addEventListener('smarthome:safety-reset', () => {
        gasLeakSim = false;
        flameSim = false;
        noiseSpikeRemaining = 0;
        syncSimButtons();
      });
    })();
  </script>`;

  return renderShell({
    title: room.tenphong,
    activeNav,
    user,
    safetyState,
    mqttConfig,
    extraHead,
    body,
    scripts,
  });
}

export function renderAdminPage(
  user: SessionUser,
  safetyState?: SafetyStateRow,
  mqttConfig?: BrowserMqttConfig
): string {
  const extraHead = `
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  `;

  const demoNoticeHtml = user.is_demo
    ? `<div style="margin-bottom:16px;padding:10px 14px;border-radius:10px;border:1px solid var(--amber);background:rgba(245,158,11,0.12);color:var(--text);font-size:13.5px;">
         <strong>Chế độ Demo (Chỉ xem / Read-Only):</strong> Bạn có thể xem dashboard, biểu đồ và hồ sơ sự cố. Mọi thao tác thêm/sửa/xóa và danh sách tài khoản thật đều bị khóa ở tầng API.
       </div>`
    : "";

  const body = `
    <div class="page-head">
      <div>
        <h1>Quản trị hệ thống &amp; Dữ liệu lịch sử</h1>
        <p class="page-sub">Theo dõi lịch sử cảm biến, nhật ký thiết bị, quản lý người dùng và bản đồ vị trí lắp đặt.</p>
      </div>
      <a href="/" class="btn">Về tổng quan</a>
    </div>
    ${demoNoticeHtml}

    <div class="admin-layout">
      <aside class="sidebar-nav" aria-label="Menu quản trị">
        <button type="button" class="sidebar-btn active" data-tab="incidents">${ICONS.clipboard}<span>Hồ sơ Sự cố PCCC</span></button>
        <button type="button" class="sidebar-btn" data-tab="gas">${ICONS.alert}<span>Lịch sử Khí Gas</span></button>
        <button type="button" class="sidebar-btn" data-tab="temp">${ICONS.thermometer}<span>Lịch sử Nhiệt độ</span></button>
        <button type="button" class="sidebar-btn" data-tab="humi">${ICONS.droplet}<span>Lịch sử Độ ẩm</span></button>
        <button type="button" class="sidebar-btn" data-tab="logs">${ICONS.database}<span>Nhật ký hoạt động</span></button>
        <button type="button" class="sidebar-btn" data-tab="devices">${ICONS.cpu}<span>Quản lý Thiết bị</span></button>
        <button type="button" class="sidebar-btn" data-tab="users">${ICONS.users}<span>Quản lý Tài khoản</span></button>
        <button type="button" class="sidebar-btn" data-tab="map">${ICONS.map}<span>Bản đồ cảm biến</span></button>
      </aside>

      <section class="panel" id="admin-content" style="min-height:460px;">
        <div style="color:var(--text-muted);">Đang tải dữ liệu...</div>
      </section>
    </div>
  `;

  const scripts = `
  <script>
    (function initAdmin() {
      const content = document.getElementById('admin-content');
      let currentTab = 'incidents';
      let adminChart = null;

      function getAdminChartTokens() {
        const cs = getComputedStyle(document.documentElement);
        return {
          text: cs.getPropertyValue('--chart-text').trim() || '#4b6b6c',
          grid: cs.getPropertyValue('--chart-grid').trim() || 'rgba(15,41,42,0.10)',
          accent: cs.getPropertyValue('--accent').trim() || '#0d9488'
        };
      }
      const initAdmChart = getAdminChartTokens();
      Chart.defaults.color = initAdmChart.text;
      Chart.defaults.borderColor = initAdmChart.grid;

      window.addEventListener('anubis:theme-change', () => {
        const t = getAdminChartTokens();
        Chart.defaults.color = t.text;
        Chart.defaults.borderColor = t.grid;
        if (adminChart) {
          if (adminChart.options.scales?.x?.ticks) adminChart.options.scales.x.ticks.color = t.text;
          if (adminChart.options.scales?.y?.ticks) adminChart.options.scales.y.ticks.color = t.text;
          if (adminChart.options.scales?.y?.grid) adminChart.options.scales.y.grid.color = t.grid;
          if (adminChart.options.plugins?.legend?.labels) adminChart.options.plugins.legend.labels.color = t.text;
          adminChart.update();
        }
      });

      function esc(v) {
        return String(v ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
      }

      async function loadIncidents(status = 'all') {
        const res = await fetch('/api/admin/incidents?status=' + encodeURIComponent(status));
        const data = await res.json();
        if (!data.ok) { content.innerHTML = '<p>Lỗi tải hồ sơ sự cố.</p>'; return; }

        const s = data.summary || { total: 0, active: 0, resolved: 0, falseAlarm: 0, avgResponseSec: 0, maxPeakGas: 0 };
        const statusMeta = {
          active: 'Đang diễn ra',
          silenced: 'Đã tắt còi (Theo dõi)',
          resolved: 'Đã xử lý',
          false_alarm: 'Báo động giả'
        };

        const timelineHtml = (data.incidents || []).map(inc => {
          let pbList = [];
          try { pbList = JSON.parse(inc.playbook_actions || '[]'); } catch {}
          const pbChips = Array.isArray(pbList) && pbList.length > 0
            ? '<div class="playbook-chips">' + pbList.map(a => '<span class="playbook-chip chip-done">' + esc(a) + '</span>').join('') + '</div>'
            : '<span style="font-size:12px;color:var(--text-dim);">Không kích hoạt sơ tán liên phòng</span>';

          return \`
            <article class="incident-item status-\${esc(inc.status)}">
              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
                <div>
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
                    <span class="mono" style="font-weight:700;color:var(--text-muted);">#\${inc.id}</span>
                    <span class="status-badge \${esc(inc.status)}">\${esc(statusMeta[inc.status] || inc.status)}</span>
                    <span class="pill" style="font-size:11.5px;padding:2px 8px;">\${esc(inc.room_name)}</span>
                  </div>
                  <div style="font-weight:700;font-size:15px;">\${esc(inc.reason)}</div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  \${inc.status !== 'resolved' ? \`<button class="btn btn-sm btn-success" onclick="window.__setIncidentStatus(\${inc.id}, 'resolved')">Đã xử lý</button>\` : ''}
                  \${inc.status !== 'false_alarm' ? \`<button class="btn btn-sm" onclick="window.__setIncidentStatus(\${inc.id}, 'false_alarm')">Báo động giả</button>\` : ''}
                  <button class="btn btn-sm btn-danger" onclick="window.__delIncident(\${inc.id})">Xóa</button>
                </div>
              </div>

              <div class="incident-meta-row mono">
                <span>Đỉnh Gas: <strong style="color:var(--danger-text);">\${Math.round(inc.peak_gas)} ppm</strong></span>
                <span>· Đỉnh Nhiệt: <strong style="color:var(--amber-text);">\${Number(inc.peak_temp).toFixed(1)}°C</strong></span>
                <span>· ΔT/Δt: \${inc.peak_temp_rate >= 0 ? '+' : ''}\${Number(inc.peak_temp_rate).toFixed(1)}°C/p</span>
                <span>· KY-026: \${inc.flame_detected ? 'Có lửa' : 'Không'}</span>
                <span>· Bắt đầu: \${esc(inc.started_at)}</span>
                <span>· Phản hồi MTTR: <strong style="color:var(--emerald-text);">\${inc.response_seconds !== null ? inc.response_seconds + 's' : 'Đang mở'}</strong></span>
                \${inc.resolved_by ? \`<span>· Xử lý bởi: \${esc(inc.resolved_by)}</span>\` : ''}
              </div>

              \${pbChips}

              <form class="incident-note-form" onsubmit="return window.__saveIncidentNote(event, \${inc.id})">
                <input class="input" name="note" value="\${esc(inc.note || '')}" placeholder="Ghi chú nguyên nhân / kết quả diễn tập..." style="flex:1;min-width:220px;" />
                <button type="submit" class="btn btn-sm btn-primary">Lưu ghi chú</button>
              </form>
            </article>
          \`;
        }).join('');

        content.innerHTML = \`
          <div class="panel-header" style="flex-wrap:wrap;gap:12px;">
            <div class="panel-title">${ICONS.clipboard}<span>Hồ sơ Sự cố PCCC &amp; Báo cáo kiểm toán</span></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <a href="/api/admin/incidents/export?status=\${encodeURIComponent(status)}" class="btn btn-sm">${ICONS.download}<span>Xuất CSV</span></a>
              <a href="/admin/incidents/report?status=\${encodeURIComponent(status)}" target="_blank" class="btn btn-sm btn-primary">${ICONS.printer}<span>In / Xuất PDF</span></a>
            </div>
          </div>

          <div class="incident-kpi-grid">
            <div class="metric-box"><div class="metric-label"><span>Tổng sự cố</span></div><div class="metric-value mono">\${s.total}</div><div class="metric-foot">Đang mở: \${s.active}</div></div>
            <div class="metric-box"><div class="metric-label"><span>Đã xử lý / Báo giả</span></div><div class="metric-value mono" style="color:var(--emerald-text);">\${s.resolved} / \${s.falseAlarm}</div><div class="metric-foot">Tỷ lệ đóng hồ sơ</div></div>
            <div class="metric-box"><div class="metric-label"><span>MTTR trung bình</span></div><div class="metric-value mono" style="color:var(--accent);">\${s.avgResponseSec}s</div><div class="metric-foot">Thời gian xác nhận</div></div>
            <div class="metric-box"><div class="metric-label"><span>Đỉnh Gas cực đại</span></div><div class="metric-value mono" style="color:var(--danger-text);">\${s.maxPeakGas} ppm</div><div class="metric-foot">Sensor Fusion peak</div></div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">
            \${[
              ['all', 'Tất cả'],
              ['active', 'Đang diễn ra'],
              ['resolved', 'Đã xử lý'],
              ['false_alarm', 'Báo động giả']
            ].map(([k, lbl]) => \`<button class="btn btn-sm \${status === k ? 'btn-primary' : ''}" onclick="window.__filterIncidents('\${k}')">\${lbl}</button>\`).join('')}
          </div>

          <div class="incident-timeline">\${timelineHtml || '<p style="color:var(--text-dim);">Chưa có sự cố nào phù hợp bộ lọc.</p>'}</div>
        \`;

        window.__filterIncidents = (next) => loadIncidents(next);
        window.__setIncidentStatus = async (id, nextStatus) => {
          const r = await fetch('/api/admin/incidents/' + id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: nextStatus })
          });
          const d = await r.json();
          if (d.ok) { window.SMARTHOME.toast('Đã cập nhật trạng thái sự cố #' + id, 'ok'); loadIncidents(status); }
          else window.SMARTHOME.toast(d.error || 'Không có quyền thao tác', 'error');
        };
        window.__saveIncidentNote = async (ev, id) => {
          ev.preventDefault();
          const note = new FormData(ev.target).get('note');
          const r = await fetch('/api/admin/incidents/' + id, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ note })
          });
          const d = await r.json();
          if (d.ok) window.SMARTHOME.toast('Đã lưu ghi chú sự cố #' + id, 'ok');
          else window.SMARTHOME.toast(d.error || 'Không có quyền thao tác', 'error');
          return false;
        };
        window.__delIncident = async (id) => {
          const r = await fetch('/api/admin/incidents/' + id, { method: 'DELETE' });
          const d = await r.json();
          if (d.ok) { window.SMARTHOME.toast('Đã xóa hồ sơ #' + id, 'ok'); loadIncidents(status); }
          else window.SMARTHOME.toast(d.error || 'Không có quyền thao tác', 'error');
        };
      }

      async function loadSensors(type, title, color, unit, page = 1) {
        const res = await fetch('/api/admin/sensors?type=' + type + '&page=' + page);
        const data = await res.json();
        if (!data.ok) { content.innerHTML = '<p>Lỗi tải dữ liệu.</p>'; return; }

        const rowsHtml = data.rows.map(r => \`
          <tr>
            <td class="mono">\${r.id_dulieu}</td>
            <td class="mono">\${esc(r.thoigian)}</td>
            <td>\${esc(r.tenphong)}</td>
            <td class="mono" style="font-weight:600;color:\${color};">\${r.giatri} \${unit}</td>
            <td>
              <button class="btn btn-sm btn-danger" onclick="window.__delSensor(\${r.id_dulieu})">Xóa</button>
            </td>
          </tr>
        \`).join('');

        content.innerHTML = \`
          <div class="panel-header">
            <div class="panel-title"><span>\${title} (\${data.total} bản ghi)</span></div>
          </div>
          <div class="chart-canvas-wrap" style="height:220px;margin-bottom:20px;"><canvas id="adminSensorChart"></canvas></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Thời gian</th><th>Phòng</th><th>Giá trị</th><th>Thao tác</th></tr></thead>
              <tbody>\${rowsHtml}</tbody>
            </table>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
            <button class="btn btn-sm" \${page <= 1 ? 'disabled' : ''} id="prev-p">Trang trước</button>
            <span class="pill mono">Trang \${page} / \${data.totalPages}</span>
            <button class="btn btn-sm" \${page >= data.totalPages ? 'disabled' : ''} id="next-p">Trang sau</button>
          </div>
        \`;

        document.getElementById('prev-p')?.addEventListener('click', () => loadSensors(type, title, color, unit, page - 1));
        document.getElementById('next-p')?.addEventListener('click', () => loadSensors(type, title, color, unit, page + 1));

        window.__delSensor = async (id) => {
          const r = await fetch('/api/admin/sensors/' + id, { method: 'DELETE' });
          const d = await r.json();
          if (d.ok) {
            window.SMARTHOME.toast('Đã xóa bản ghi #' + id, 'ok');
            loadSensors(type, title, color, unit, page);
          } else {
            window.SMARTHOME.toast(d.error || 'Không có quyền thao tác', 'error');
          }
        };

        if (adminChart) adminChart.destroy();
        const t = getAdminChartTokens();
        const ctx = document.getElementById('adminSensorChart').getContext('2d');
        adminChart = new Chart(ctx, {
          type: 'line',
          data: {
            labels: data.chart.map(c => (c.thoigian || '').slice(11, 19)),
            datasets: [{
              label: title + ' (' + unit + ')',
              data: data.chart.map(c => c.giatri),
              borderColor: color,
              backgroundColor: color + '24',
              fill: true,
              tension: 0.3,
              pointRadius: 3
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: t.text } } },
            scales: {
              x: { ticks: { color: t.text }, grid: { display: false } },
              y: { ticks: { color: t.text }, grid: { color: t.grid } }
            }
          }
        });
      }

      async function loadLogs(category = 'all', page = 1) {
        const res = await fetch('/api/admin/logs?category=' + category + '&page=' + page);
        const data = await res.json();
        const rowsHtml = data.rows.map(r => \`
          <tr>
            <td class="mono">\${esc(r.thoigian)}</td>
            <td>\${esc(r.tenphong)}</td>
            <td>\${esc(r.tenthietbi)}</td>
            <td>\${esc(r.hanhdong)}</td>
            <td class="mono">\${esc(r.username)}</td>
            <td><button class="btn btn-sm btn-danger" onclick="window.__delLog(\${r.lichsu_id})">Xóa</button></td>
          </tr>
        \`).join('');

        content.innerHTML = \`
          <div class="panel-header" style="flex-wrap:wrap;">
            <div class="panel-title"><span>Nhật ký hoạt động thiết bị (\${data.total})</span></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              \${['all','den','maylanh','keypad','gas'].map(cat => \`
                <button class="btn btn-sm \${category === cat ? 'btn-primary' : ''}" onclick="window.__setLogCat('\${cat}')">\${cat === 'all' ? 'Tất cả' : cat.toUpperCase()}</button>
              \`).join('')}
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Thời gian</th><th>Phòng</th><th>Thiết bị</th><th>Hành động</th><th>User</th><th>Thao tác</th></tr></thead>
              <tbody>\${rowsHtml || '<tr><td colspan="6" style="text-align:center;">Không có dữ liệu</td></tr>'}</tbody>
            </table>
          </div>
          <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
            <button class="btn btn-sm" \${page <= 1 ? 'disabled' : ''} id="logs-prev-p">Trang trước</button>
            <span class="pill mono">Trang \${page} / \${data.totalPages || 1}</span>
            <button class="btn btn-sm" \${page >= (data.totalPages || 1) ? 'disabled' : ''} id="logs-next-p">Trang sau</button>
          </div>
        \`;
        document.getElementById('logs-prev-p')?.addEventListener('click', () => loadLogs(category, page - 1));
        document.getElementById('logs-next-p')?.addEventListener('click', () => loadLogs(category, page + 1));
        window.__setLogCat = (c) => loadLogs(c, 1);
        window.__delLog = async (id) => {
          const r = await fetch('/api/admin/logs/' + id, { method: 'DELETE' });
          const d = await r.json();
          if (d.ok) {
            window.SMARTHOME.toast('Đã xóa log #' + id, 'ok');
            loadLogs(category, page);
          } else {
            window.SMARTHOME.toast(d.error || 'Không có quyền thao tác', 'error');
          }
        };
      }

      async function loadDevices() {
        const res = await fetch('/api/admin/devices');
        const data = await res.json();
        const rowsHtml = data.devices.map(d => \`
          <tr>
            <td class="mono">\${d.id_thietbi}</td>
            <td>\${esc(d.tenthietbi)}</td>
            <td><span class="pill">\${esc(d.trangthai)}</span></td>
            <td>\${esc(d.tenphong)}</td>
            <td>\${esc(d.tenloai)}</td>
            <td>\${d.id_thietbi > 17 ? \`<button class="btn btn-sm btn-danger" onclick="window.__delDevice(\${d.id_thietbi})">Xóa</button>\` : '<span style="color:var(--text-dim);font-size:12px;">Hệ thống</span>'}</td>
          </tr>
        \`).join('');

        content.innerHTML = \`
          <div class="panel-header"><div class="panel-title"><span>Danh sách thiết bị IoT (\${data.devices.length})</span></div></div>
          <form id="add-device-form" class="admin-form-grid">
            <input class="input" name="tenthietbi" placeholder="Tên thiết bị mới..." required />
            <input class="input" name="trangthai" value="Tắt" required />
            <select class="input" name="phong_id">\${data.rooms.map(r => \`<option value="\${r.id_phong}">\${esc(r.tenphong)}</option>\`).join('')}</select>
            <select class="input" name="type_id">\${data.types.map(t => \`<option value="\${t.type_id}">\${esc(t.tenloai)}</option>\`).join('')}</select>
            <button class="btn btn-primary" type="submit">Thêm</button>
          </form>
          <div class="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>Tên thiết bị</th><th>Trạng thái</th><th>Phòng</th><th>Loại</th><th>Thao tác</th></tr></thead>
              <tbody>\${rowsHtml}</tbody>
            </table>
          </div>
        \`;

        document.getElementById('add-device-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const r = await fetch('/api/admin/devices', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              tenthietbi: fd.get('tenthietbi'),
              trangthai: fd.get('trangthai'),
              phong_id: Number(fd.get('phong_id')),
              type_id: Number(fd.get('type_id'))
            })
          });
          const resp = await r.json();
          if (resp.ok) { window.SMARTHOME.toast('Đã thêm thiết bị', 'ok'); loadDevices(); }
          else window.SMARTHOME.toast(resp.error || 'Lỗi thêm thiết bị', 'error');
        });

        window.__delDevice = async (id) => {
          const r = await fetch('/api/admin/devices/' + id, { method: 'DELETE' });
          const resp = await r.json();
          if (resp.ok) { window.SMARTHOME.toast('Đã xóa thiết bị', 'ok'); loadDevices(); }
          else window.SMARTHOME.toast(resp.error, 'error');
        };
      }

      async function loadUsers() {
        const res = await fetch('/api/admin/users');
        const data = await res.json();
        if (!data.ok) {
          content.innerHTML = '<div class="panel-header"><div class="panel-title"><span>Quản lý tài khoản</span></div></div><p style="color:var(--text-muted);">' + esc(data.error || 'Không có quyền xem danh sách tài khoản.') + '</p>';
          return;
        }
        const rowsHtml = data.users.map(u => \`
          <tr>
            <td class="mono">\${esc(u.username)}</td>
            <td>\${esc(u.tennguoidung)}</td>
            <td>\${u.loai_tk === 1 ? '<span class="pill demo">Quản trị</span>' : '<span class="pill">Người dùng</span>'}</td>
            <td class="mono">\${esc(u.created_at)}</td>
            <td>\${u.username === 'admin' || u.username === 'user' ? '<span style="color:var(--text-dim);font-size:12px;">Demo mặc định</span>' : \`<button class="btn btn-sm btn-danger" onclick="window.__delUser('\${esc(u.username)}')">Xóa</button>\`}</td>
          </tr>
        \`).join('');

        content.innerHTML = \`
          <div class="panel-header"><div class="panel-title"><span>Quản lý tài khoản (\${data.users.length})</span></div></div>
          <form id="add-user-form" class="admin-form-grid-user">
            <input class="input" name="username" placeholder="Username" required />
            <input class="input" name="tennguoidung" placeholder="Họ tên" required />
            <input class="input" type="password" name="password" placeholder="Mật khẩu >= 6 ký tự" required />
            <select class="input" name="loai_tk"><option value="0">Người dùng</option><option value="1">Quản trị</option></select>
            <button class="btn btn-primary" type="submit">Tạo</button>
          </form>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Username</th><th>Họ tên</th><th>Quyền</th><th>Ngày tạo</th><th>Thao tác</th></tr></thead>
              <tbody>\${rowsHtml}</tbody>
            </table>
          </div>
        \`;

        document.getElementById('add-user-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          const r = await fetch('/api/admin/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              username: fd.get('username'),
              tennguoidung: fd.get('tennguoidung'),
              password: fd.get('password'),
              loai_tk: Number(fd.get('loai_tk'))
            })
          });
          const resp = await r.json();
          if (resp.ok) { window.SMARTHOME.toast('Đã tạo tài khoản', 'ok'); loadUsers(); }
          else window.SMARTHOME.toast(resp.error || 'Lỗi tạo tài khoản', 'error');
        });

        window.__delUser = async (u) => {
          const r = await fetch('/api/admin/users/' + encodeURIComponent(u), { method: 'DELETE' });
          const resp = await r.json();
          if (resp.ok) { window.SMARTHOME.toast('Đã xóa tài khoản ' + u, 'ok'); loadUsers(); }
          else window.SMARTHOME.toast(resp.error, 'error');
        };
      }

      function loadMap() {
        content.innerHTML = \`
          <div class="panel-header"><div class="panel-title"><span>Vị trí lắp đặt cụm cảm biến</span></div></div>
          <p style="color:var(--text-muted);font-size:13.5px;margin-bottom:14px;">Bản đồ hiển thị vị trí triển khai hệ thống giám sát cháy &amp; rò rỉ khí gas.</p>
          <div id="sensor-map" style="height:400px;border-radius:10px;border:1px solid var(--border);overflow:hidden;"></div>
        \`;
        const map = L.map('sensor-map').setView([10.249839, 105.961568], 16);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
        L.marker([10.249839, 105.961568]).addTo(map).bindPopup('Cụm cảm biến SmartHome IoT').openPopup();
      }

      function switchTab(tab) {
        currentTab = tab;
        document.querySelectorAll('.sidebar-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
        if (tab === 'incidents') loadIncidents('all');
        else if (tab === 'gas') loadSensors('Gas', 'Lịch sử Khí Gas', '#10b981', 'ppm', 1);
        else if (tab === 'temp') loadSensors('NhietDo', 'Lịch sử Nhiệt độ', '#f59e0b', '°C', 1);
        else if (tab === 'humi') loadSensors('DoAm', 'Lịch sử Độ ẩm', '#0d9488', '%', 1);
        else if (tab === 'logs') loadLogs('all', 1);
        else if (tab === 'devices') loadDevices();
        else if (tab === 'users') loadUsers();
        else if (tab === 'map') loadMap();
      }

      document.querySelectorAll('.sidebar-btn').forEach(btn => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
      switchTab(currentTab);
    })();
  </script>`;

  return renderShell({
    title: "Quản trị dữ liệu",
    activeNav: "admin",
    user,
    safetyState,
    mqttConfig,
    extraHead,
    body,
    scripts,
  });
}
