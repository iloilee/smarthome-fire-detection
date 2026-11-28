import type { ActivityLogRow, DeviceRow, SafetyStateRow, SceneRow, ScheduleRow, SensorPoint, SessionUser } from "../types";
import { APP_CSS } from "./styles";
import { ICONS, escHtml, renderShell } from "./layout";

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
  <meta name="theme-color" content="#0b1117" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>${APP_CSS}</style>
</head>
<body>
  <div class="auth-shell">
    <div class="auth-grid">
      <section class="auth-aside">
        <div>
          <div class="brand" style="margin-bottom:20px;">
            <span class="brand-mark">${ICONS.brand}</span>
            <span>Anubis SmartHome IoT</span>
          </div>
          <h1 style="font-size:26px;font-weight:700;letter-spacing:-0.025em;line-height:1.25;margin-bottom:12px;">
            Hệ thống giám sát nhà thông minh &amp; cảnh báo rò rỉ khí gas
          </h1>
          <p style="color:var(--text-muted);font-size:14.5px;margin-bottom:24px;">
            Kết nối ESP32 đa phòng qua MQTT thời gian thực, lưu trữ dữ liệu biên trên Cloudflare Workers + D1 và trực quan hóa tức thì.
          </p>
          <ul class="feature-list">
            <li>${ICONS.alert}<span>Cảnh báo đa ngưỡng: Khí Gas &gt; 600 ppm, Nhiệt độ &gt; 40°C, Độ ẩm &gt; 80%.</span></li>
            <li>${ICONS.cpu}<span>Điều khiển Đèn, Quạt, Máy lạnh, Rèm cửa &amp; Khóa Keypad cho 3 phòng độc lập.</span></li>
            <li>${ICONS.database}<span>Hỗ trợ Live Demo 24/7 ngay trên trình duyệt &amp; đồng bộ phần cứng ESP32 thật.</span></li>
          </ul>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:16px;">
          <div style="font-size:12.5px;color:var(--text-dim);margin-bottom:10px;">Trải nghiệm nhanh dành cho nhà tuyển dụng &amp; khách tham quan:</div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="button" id="demo-admin-btn" class="btn btn-primary" style="flex:1;">Demo Admin (1-click)</button>
            <button type="button" id="demo-user-btn" class="btn" style="flex:1;">Demo User</button>
          </div>
          <div class="mono" style="font-size:12px;color:var(--text-dim);margin-top:10px;">
            admin / 123456 · user / 123456 · Keypad cửa: 1234
          </div>
        </div>
      </section>

      <section class="auth-form-pane">
        <div class="tabs" role="tablist">
          <button type="button" class="tab-btn active" id="tab-login">Đăng nhập</button>
          <button type="button" class="tab-btn" id="tab-register">Đăng ký</button>
        </div>

        <div id="auth-alert" style="display:none;padding:10px 12px;border-radius:8px;font-size:13.5px;"></div>

        <form id="login-form" style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;">Tên đăng nhập</label>
            <input class="input" type="text" name="username" placeholder="Nhập username (ví dụ: admin)" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;">Mật khẩu</label>
            <input class="input" type="password" name="password" placeholder="Nhập mật khẩu" required />
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:4px;padding:11px;">Đăng nhập hệ thống</button>
        </form>

        <form id="register-form" style="display:none;flex-direction:column;gap:14px;">
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;">Họ tên hiển thị</label>
            <input class="input" type="text" name="tennguoidung" placeholder="Nguyễn Văn A" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;">Tên đăng nhập</label>
            <input class="input" type="text" name="username" placeholder="3-32 ký tự (không dấu)" required />
          </div>
          <div>
            <label style="display:block;font-size:13px;color:var(--text-muted);margin-bottom:6px;">Mật khẩu</label>
            <input class="input" type="password" name="password" placeholder="Tối thiểu 6 ký tự" required />
          </div>
          <button type="submit" class="btn btn-primary" style="margin-top:4px;padding:11px;">Tạo tài khoản</button>
        </form>
      </section>
    </div>
  </div>

  <script>
    const alertBox = document.getElementById('auth-alert');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');

    function showAlert(msg, isOk) {
      alertBox.style.display = 'block';
      alertBox.style.background = isOk ? 'var(--emerald-bg)' : 'var(--danger-bg)';
      alertBox.style.border = '1px solid ' + (isOk ? 'rgba(16,185,129,0.45)' : 'rgba(239,68,68,0.45)');
      alertBox.style.color = isOk ? '#a7f3d0' : '#fecaca';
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

export function renderOverviewPage(
  user: SessionUser,
  rooms: RoomOverviewData[],
  recentLogs: ActivityLogRow[],
  safetyState?: SafetyStateRow,
  scenes: SceneRow[] = [],
  schedules: ScheduleRow[] = []
): string {
  const totalDevices = rooms.reduce((acc, r) => acc + r.devices.length, 0);
  const activeDevices = rooms.reduce(
    (acc, r) => acc + r.devices.filter((d) => ["Hoạt Động", "Mở"].includes(d.trangthai)).length,
    0
  );
  const kitchen = rooms.find((r) => r.id_phong === 3);
  const gasVal = safetyState ? Math.round(safetyState.gas_avg) : kitchen?.sensors?.Gas ?? 250;
  const safetyLevel = safetyState?.level ?? (gasVal > 600 ? "critical" : "normal");
  const gasDanger = safetyLevel === "critical";
  const gasWarning = safetyLevel === "warning";

  const roomCards = rooms
    .map((room) => {
      const icon = room.id_phong === 1 ? ICONS.sofa : room.id_phong === 2 ? ICONS.bed : ICONS.chef;
      const temp = room.sensors.NhietDo ?? "--";
      const humi = room.sensors.DoAm ?? "--";
      const gas = room.sensors.Gas;
      const activeCnt = room.devices.filter((d) => ["Hoạt Động", "Mở"].includes(d.trangthai)).length;
      const isRoomCritical = room.id_phong === 3 ? gasDanger : typeof temp === "number" && temp > 45;
      const isRoomWarn = room.id_phong === 3 ? gasWarning : typeof temp === "number" && temp >= 38;
      const pillCls = isRoomCritical ? "danger" : isRoomWarn ? "warning" : "live";
      const pillLabel = isRoomCritical ? "Khẩn cấp" : isRoomWarn ? "Cảnh báo sớm" : "Bình thường";

      return `
      <section class="panel" style="display:flex;flex-direction:column;gap:16px;">
        <div class="panel-header" style="margin-bottom:0;">
          <div class="panel-title">${icon}<span>${escHtml(room.tenphong)}</span></div>
          <span class="pill ${pillCls}">
            <span class="dot"></span>${pillLabel}
          </span>
        </div>

        <div style="display:grid;grid-template-columns:repeat(${room.id_phong === 3 ? 3 : 2},1fr);gap:10px;">
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">Nhiệt độ</div>
            <div class="mono" style="font-size:20px;font-weight:700;color:var(--amber);">${temp}°C</div>
          </div>
          <div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:12px;">
            <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">Độ ẩm</div>
            <div class="mono" style="font-size:20px;font-weight:700;color:var(--accent);">${humi}%</div>
          </div>
          ${
            room.id_phong === 3
              ? `<div style="background:var(--surface-2);border:1px solid var(--border);border-radius:8px;padding:12px;">
                   <div style="font-size:12px;color:var(--text-muted);margin-bottom:4px;">Khí Gas</div>
                   <div class="mono" style="font-size:20px;font-weight:700;color:${gasDanger ? "#f87171" : gasWarning ? "#fbbf24" : "var(--emerald)"};">${gas ?? "--"} <span style="font-size:12px;">ppm</span></div>
                 </div>`
              : ""
          }
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;padding-top:4px;border-top:1px solid var(--border);">
          <span style="font-size:13px;color:var(--text-muted);">${activeCnt}/${room.devices.length} thiết bị đang bật</span>
          <a href="/rooms/${room.slug}" class="btn btn-primary btn-sm">Mở bảng điều khiển</a>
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

  const fusionLabel = gasDanger ? "KHẨN CẤP" : gasWarning ? "Cảnh báo sớm" : "An toàn";
  const fusionColor = gasDanger ? "#fca5a5" : gasWarning ? "#fbbf24" : "var(--emerald)";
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
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;">
            <span class="scene-icon-badge" style="color:${escHtml(sc.color)};background:${escHtml(sc.color)}1f;">${iconSvg}</span>
            <span class="pill mono" style="font-size:11px;padding:2px 8px;">${actionCount} lệnh</span>
          </div>
          <div style="font-weight:700;font-size:15px;">${escHtml(sc.name)}</div>
          <div style="font-size:12.5px;color:var(--text-muted);line-height:1.45;">${escHtml(sc.description)}</div>
          <div class="mono" style="font-size:11.5px;color:var(--text-dim);margin-top:auto;">
            ${sc.last_triggered_at ? `Lần cuối: ${escHtml(sc.last_triggered_at)}` : "Bấm để kích hoạt 1 chạm"}
          </div>
        </button>`;
    })
    .join("");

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
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
          <button type="button" class="btn btn-sm" onclick="window.__runSchedule(${sch.id})">Chạy</button>
          <button type="button" class="btn btn-sm ${sch.enabled ? "btn-success" : ""}" onclick="window.__toggleSchedule(${sch.id}, ${sch.enabled ? 0 : 1})">${sch.enabled ? "Bật" : "Tắt"}</button>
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
        <p class="page-sub">Sensor Fusion đa cảm biến, Playbook sơ tán liên phòng và điều khiển thiết bị qua MQTT &amp; Edge API.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" id="overview-evacuate-btn" class="btn btn-danger-solid">${ICONS.alert}<span>Kích hoạt sơ tán khẩn cấp</span></button>
        <a href="/rooms/kitchen" class="btn btn-danger">${ICONS.flame}<span>Kiểm tra Phòng Bếp &amp; Gas</span></a>
        ${user.loai_tk === 1 ? `<a href="/admin" class="btn">${ICONS.database}<span>Quản trị &amp; Báo cáo</span></a>` : ""}
      </div>
    </div>

    <div class="metrics-strip">
      <div class="metric-box ${gasDanger ? "alert" : gasWarning ? "warning" : ""}" id="overview-fusion-box">
        <div class="metric-label"><span>Trạng thái Sensor Fusion</span>${ICONS.flame}</div>
        <div class="metric-value" style="font-size:22px;color:${fusionColor};" id="overview-fusion-level">${fusionLabel}</div>
        <div class="metric-foot" id="overview-fusion-reason">${escHtml(safetyState?.reason ?? "Gas < 350 ppm, Nhiệt < 38°C")}</div>
      </div>
      <div class="metric-box">
        <div class="metric-label"><span>Thiết bị hoạt động</span>${ICONS.cpu}</div>
        <div class="metric-value mono" style="color:var(--emerald);">${activeDevices} / ${totalDevices}</div>
        <div class="metric-foot">Playbook liên phòng: ${safetyState?.playbook_active ? "ĐANG KÍCH HOẠT" : "Sẵn sàng"}</div>
      </div>
      <div class="metric-box ${gasDanger ? "alert" : gasWarning ? "warning" : ""}">
        <div class="metric-label"><span>Gas TB (MA6) · ΔT/Δt</span>${ICONS.alert}</div>
        <div class="metric-value mono" style="color:${fusionColor};">${gasVal} ppm</div>
        <div class="metric-foot mono">ΔT/Δt: ${rateText} · Nhả &lt; 450 ppm</div>
      </div>
      <div class="metric-box">
        <div class="metric-label"><span>Giao thức &amp; Lịch sử</span>${ICONS.home}</div>
        <div class="metric-value" style="font-size:20px;">MQTT + HTTPS</div>
        <div class="metric-foot mono">3 phòng · ANUBIS_IOT/*</div>
      </div>
    </div>

    <div class="automation-grid">
      <section class="panel" style="margin-bottom:0;">
        <div class="panel-header">
          <div class="panel-title">${ICONS.home}<span>Ngữ cảnh 1 chạm (SmartHome Scenes)</span></div>
          <span class="pill live"><span class="dot"></span>Đồng bộ 3 phòng</span>
        </div>
        <div class="scene-grid" id="scene-grid">${sceneCardsHtml}</div>
      </section>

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
          <button type="submit" class="btn btn-primary btn-sm">Thêm lịch</button>
        </form>
      </section>
    </div>

    <div class="grid-3" style="margin-bottom:24px;">
      ${roomCards}
    </div>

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
        if (box) {
          box.classList.toggle('alert', st.level === 'critical');
          box.classList.toggle('warning', st.level === 'warning');
        }
        if (lv) {
          lv.textContent = st.level === 'critical' ? 'KHẨN CẤP' : st.level === 'warning' ? 'Cảnh báo sớm' : 'An toàn';
          lv.style.color = st.level === 'critical' ? '#fca5a5' : st.level === 'warning' ? '#fbbf24' : 'var(--emerald)';
        }
        if (rs) rs.textContent = st.reason || '';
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
        }
      };

      window.__delSchedule = async (id) => {
        const res = await fetch('/api/schedules/' + id, { method: 'DELETE' });
        const data = await res.json();
        if (data.ok) {
          window.SMARTHOME.toast('Đã xóa lịch #' + id, 'ok');
          location.reload();
        }
      };
    })();
  </script>`;

  return renderShell({
    title: "Tổng quan",
    activeNav: "overview",
    user,
    safetyState,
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
}

export function renderRoomPage(props: RoomPageProps): string {
  const { user, room, devices, sensors, history, safetyState } = props;
  const activeNav = room.slug as "living-room" | "bedroom" | "kitchen";
  const mqttTopic =
    room.id_phong === 1 ? "ANUBIS_IOT/PHONGKHACH" : room.id_phong === 2 ? "ANUBIS_IOT/PHONGNGU" : "ANUBIS_IOT/PHONGBEP";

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
               <div class="metric-value mono" id="val-gas" style="color:${initLevel === "critical" ? "#fca5a5" : initLevel === "warning" ? "#fbbf24" : "var(--emerald)"};">${initGas} ppm</div>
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
              <button type="button" class="btn btn-sm btn-success ctrl-btn" data-key="den" data-id="${deviceIds.den}" data-state="Hoạt Động" data-action="Bật đèn" data-cmd="BATDEN">Bật</button>
              <button type="button" class="btn btn-sm btn-danger ctrl-btn" data-key="den" data-id="${deviceIds.den}" data-state="Tắt" data-action="Tắt đèn" data-cmd="TATDEN">Tắt</button>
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
              <button type="button" class="btn btn-sm btn-success ctrl-btn" data-key="quat" data-id="${deviceIds.quat}" data-state="Hoạt Động" data-action="Bật quạt" data-cmd="BATQUAT">Bật</button>
              <button type="button" class="btn btn-sm btn-danger ctrl-btn" data-key="quat" data-id="${deviceIds.quat}" data-state="Tắt" data-action="Tắt quạt" data-cmd="TATQUAT">Tắt</button>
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
              <button type="button" class="btn btn-sm btn-success ctrl-btn" data-key="maylanh" data-id="${deviceIds.maylanh}" data-state="Hoạt Động" data-action="Bật máy lạnh" data-cmd="BATMAYLANH">Bật</button>
              <button type="button" class="btn btn-sm btn-danger ctrl-btn" data-key="maylanh" data-id="${deviceIds.maylanh}" data-state="Tắt" data-action="Tắt máy lạnh" data-cmd="TATMAYLANH">Tắt</button>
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
                     <button type="button" class="btn btn-sm btn-success ctrl-btn" data-key="rem" data-id="${deviceIds.rem}" data-state="Mở" data-action="Mở rèm cửa" data-cmd="MOREM">Mở</button>
                     <button type="button" class="btn btn-sm btn-danger ctrl-btn" data-key="rem" data-id="${deviceIds.rem}" data-state="Đóng" data-action="Đóng rèm cửa" data-cmd="DONGREM">Đóng</button>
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
                   <span class="mono" style="font-size:12.5px;color:#fca5a5;">Ngưỡng đỏ: 600 ppm</span>
                 </div>
                 <div class="chart-canvas-wrap"><canvas id="gasChart"></canvas></div>
               </section>`
            : ""
        }
        <section class="chart-box">
          <div class="panel-header">
            <div class="panel-title">${ICONS.thermometer}<span>Biểu đồ Nhiệt độ (°C)</span></div>
            <span class="mono" style="font-size:12.5px;color:var(--amber);">Ngưỡng cảnh báo: 40°C</span>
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

      // ===== Chart.js setup =====
      Chart.defaults.color = '#94a3b8';
      Chart.defaults.borderColor = 'rgba(148,163,184,0.12)';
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

      const tempChart = buildLineChart('tempChart', 'Nhiệt độ (°C)', '#f59e0b', 10, 60, 40, INIT_HISTORY.NhietDo);
      const humiChart = buildLineChart('humiChart', 'Độ ẩm (%)', '#38bdf8', 20, 100, 80, INIT_HISTORY.DoAm);
      const gasChart = buildLineChart('gasChart', 'Khí Gas (ppm)', '#10b981', 0, 1000, 600, INIT_HISTORY.Gas);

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
        const color = isCrit ? '#fca5a5' : isWarn ? '#fbbf24' : 'var(--emerald)';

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
          flameEl.style.color = st.flame ? '#fca5a5' : 'var(--emerald)';
        }
        if (reasonEl) {
          reasonEl.textContent = (st.reason || '') + ' (' + (st.consecutive_high || 0) + '/3 chu kỳ)';
        }
        if (banner) banner.classList.toggle('visible', isCrit);
        if (bannerTitle) bannerTitle.textContent = st.reason || 'Cảnh báo cháy khẩn cấp!';
        if (gasChart) {
          gasChart.data.datasets[0].borderColor = isCrit ? '#ef4444' : isWarn ? '#f59e0b' : '#10b981';
          gasChart.data.datasets[0].backgroundColor = isCrit ? 'rgba(239,68,68,0.22)' : isWarn ? 'rgba(245,158,11,0.18)' : 'rgba(16,185,129,0.18)';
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
        const stEl = document.getElementById('st-' + key);
        if (!stEl) return;
        stEl.textContent = stateText;
        const on = stateText.toLowerCase().includes('hoạt') || stateText.toLowerCase().includes('mở');
        stEl.className = 'device-state ' + (on ? 'on' : 'off');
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
            msgEl.style.color = '#fca5a5';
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

      // ===== Device controls =====
      document.querySelectorAll('.ctrl-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          if (ROOM_ID === 1 && autoMode) {
            window.SMARTHOME.toast('Vui lòng tắt Chế độ Tự động để điều khiển thủ công.', 'error');
            return;
          }
          const id = Number(btn.dataset.id);
          const key = btn.dataset.key;
          const state = btn.dataset.state;
          const action = btn.dataset.action;
          const cmd = btn.dataset.cmd + CMD_SUFFIX;

          sendMqttCommand(cmd);
          const res = await fetch('/api/devices/' + id + '/status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ trangthai: state, hanhdong: action })
          });
          const data = await res.json();
          if (data.ok) {
            const stEl = document.getElementById('st-' + key);
            if (stEl) {
              stEl.textContent = state;
              const on = state.toLowerCase().includes('hoạt') || state.toLowerCase().includes('mở');
              stEl.className = 'device-state ' + (on ? 'on' : 'off');
            }
            window.SMARTHOME.toast(action + ' thành công', 'ok');
          } else {
            window.SMARTHOME.toast(data.error || 'Lỗi cập nhật thiết bị', 'error');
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
          msgEl.style.color = '#fca5a5';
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
          msgEl.style.color = 'var(--emerald)';
          window.SMARTHOME.toast('Mở cửa phòng khách thành công', 'ok');
        } else {
          msgEl.textContent = data.message || 'Mật khẩu không đúng.';
          msgEl.style.color = '#fca5a5';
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
    extraHead,
    body,
    scripts,
  });
}

export function renderAdminPage(user: SessionUser, safetyState?: SafetyStateRow): string {
  const extraHead = `
    <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  `;

  const body = `
    <div class="page-head">
      <div>
        <h1>Quản trị hệ thống &amp; Dữ liệu lịch sử</h1>
        <p class="page-sub">Theo dõi lịch sử cảm biến, nhật ký thiết bị, quản lý người dùng và bản đồ vị trí lắp đặt.</p>
      </div>
      <a href="/" class="btn">Về tổng quan</a>
    </div>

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

      Chart.defaults.color = '#94a3b8';
      Chart.defaults.borderColor = 'rgba(148,163,184,0.12)';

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
                <span>Đỉnh Gas: <strong style="color:#fca5a5;">\${Math.round(inc.peak_gas)} ppm</strong></span>
                <span>· Đỉnh Nhiệt: <strong style="color:var(--amber);">\${Number(inc.peak_temp).toFixed(1)}°C</strong></span>
                <span>· ΔT/Δt: \${inc.peak_temp_rate >= 0 ? '+' : ''}\${Number(inc.peak_temp_rate).toFixed(1)}°C/p</span>
                <span>· KY-026: \${inc.flame_detected ? 'Có lửa' : 'Không'}</span>
                <span>· Bắt đầu: \${esc(inc.started_at)}</span>
                <span>· Phản hồi MTTR: <strong style="color:var(--emerald);">\${inc.response_seconds !== null ? inc.response_seconds + 's' : 'Đang mở'}</strong></span>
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
            <div class="metric-box"><div class="metric-label"><span>Đã xử lý / Báo giả</span></div><div class="metric-value mono" style="color:var(--emerald);">\${s.resolved} / \${s.falseAlarm}</div><div class="metric-foot">Tỷ lệ đóng hồ sơ</div></div>
            <div class="metric-box"><div class="metric-label"><span>MTTR trung bình</span></div><div class="metric-value mono" style="color:var(--accent);">\${s.avgResponseSec}s</div><div class="metric-foot">Thời gian xác nhận</div></div>
            <div class="metric-box"><div class="metric-label"><span>Đỉnh Gas cực đại</span></div><div class="metric-value mono" style="color:#fca5a5;">\${s.maxPeakGas} ppm</div><div class="metric-foot">Sensor Fusion peak</div></div>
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
          return false;
        };
        window.__delIncident = async (id) => {
          const r = await fetch('/api/admin/incidents/' + id, { method: 'DELETE' });
          const d = await r.json();
          if (d.ok) { window.SMARTHOME.toast('Đã xóa hồ sơ #' + id, 'ok'); loadIncidents(status); }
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
          await fetch('/api/admin/sensors/' + id, { method: 'DELETE' });
          window.SMARTHOME.toast('Đã xóa bản ghi #' + id, 'ok');
          loadSensors(type, title, color, unit, page);
        };

        if (adminChart) adminChart.destroy();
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
          options: { responsive: true, maintainAspectRatio: false }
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
        \`;
        window.__setLogCat = (c) => loadLogs(c, 1);
        window.__delLog = async (id) => {
          await fetch('/api/admin/logs/' + id, { method: 'DELETE' });
          window.SMARTHOME.toast('Đã xóa log #' + id, 'ok');
          loadLogs(category, page);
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
          <form id="add-device-form" style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr auto;gap:8px;margin-bottom:16px;">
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
          <form id="add-user-form" style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr auto;gap:8px;margin-bottom:16px;">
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
        else if (tab === 'humi') loadSensors('DoAm', 'Lịch sử Độ ẩm', '#38bdf8', '%', 1);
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
    extraHead,
    body,
    scripts,
  });
}
