import type { SessionUser } from "../types";
import { APP_CSS } from "./styles";

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#172536"/>
      <stop offset="100%" stop-color="#0b1117"/>
    </linearGradient>
    <linearGradient id="flame" x1="32" y1="24" x2="32" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ef4444"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#bg)" stroke="#38bdf8" stroke-opacity="0.45" stroke-width="2"/>
  <path d="M23 13a14 14 0 0 1 18 0" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round" opacity="0.85"/>
  <path d="M26.5 17.5a8.5 8.5 0 0 1 11 0" stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M13 31.5 32 16l19 15.5V48a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V31.5Z" fill="#0f1b29" stroke="#38bdf8" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M32.5 25c2.5 4.2 7.5 6.8 7.5 12.2a8 8 0 1 1-16 0c0-2.6 1.2-5 3.1-6.7.3 1.7 1.3 2.8 2.6 2.8 1.5 0 2.3-1.2 1.8-3-.3-1.2-.2-2.7 1-5.3Z" fill="url(#flame)"/>
  <path d="M32 35.5c1.5 1.8 3 3.2 3 5.2a3 3 0 1 1-6 0c0-1.7 1.2-3.4 3-5.2Z" fill="#fde047"/>
</svg>`;

export const ICONS = {
  brand: `<svg width="22" height="22" viewBox="0 0 64 64" fill="none"><path d="M23 12a14 14 0 0 1 18 0" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/><path d="M26.5 17a8.5 8.5 0 0 1 11 0" stroke="#38bdf8" stroke-width="3.2" stroke-linecap="round"/><path d="M12 31.5 32 15.5l20 16V49a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V31.5Z" stroke="#38bdf8" stroke-width="3.4" stroke-linejoin="round"/><path d="M32.5 25c2.5 4.2 7.5 6.8 7.5 12.2a8 8 0 1 1-16 0c0-2.6 1.2-5 3.1-6.7.3 1.7 1.3 2.8 2.6 2.8 1.5 0 2.3-1.2 1.8-3-.3-1.2-.2-2.7 1-5.3Z" fill="#f97316"/><path d="M32 35.5c1.5 1.8 3 3.2 3 5.2a3 3 0 1 1-6 0c0-1.7 1.2-3.4 3-5.2Z" fill="#fde047"/></svg>`,
  flame: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></svg>`,
  home: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
  sofa: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3"/><path d="M2 11v5a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v2H6v-2a2 2 0 0 0-4 0Z"/><path d="M4 18v2"/><path d="M20 18v2"/></svg>`,
  bed: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`,
  chef: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"/><path d="M6 17h12"/></svg>`,
  database: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/></svg>`,
  bulb: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>`,
  fan: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.827 16.379a6.082 6.082 0 0 1-8.618-7.002l5.412 1.45a6.082 6.082 0 0 1 7.002-8.618l-1.45 5.412a6.082 6.082 0 0 1 8.618 7.002l-5.412-1.45a6.082 6.082 0 0 1-7.002 8.618l1.45-5.412Z"/><path d="M12 12v.01"/></svg>`,
  snow: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="2" x2="22" y1="12" y2="12"/><line x1="12" x2="12" y1="2" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/></svg>`,
  curtain: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18"/><path d="M3 9h18"/></svg>`,
  thermometer: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>`,
  droplet: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>`,
  alert: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`,
  lock: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`,
  motion: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="2"/><path d="m10 20 2-6 3 3 2 3"/><path d="m6 15 4-4 3 1 4-3"/></svg>`,
  logout: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>`,
  map: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>`,
  users: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  cpu: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/></svg>`,
};

export function escHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface LayoutOptions {
  title: string;
  activeNav: "overview" | "living-room" | "bedroom" | "kitchen" | "admin";
  user: SessionUser;
  extraHead?: string;
  body: string;
  scripts?: string;
}

export function renderShell(opts: LayoutOptions): string {
  const { title, activeNav, user, extraHead = "", body, scripts = "" } = opts;
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)} · Anubis SmartHome IoT</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="shortcut icon" href="/favicon.svg" />
  <meta name="theme-color" content="#0b1117" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  ${extraHead}
  <style>${APP_CSS}</style>
</head>
<body>
  <header class="topbar">
    <div class="topbar-inner">
      <a href="/" class="brand">
        <span class="brand-mark">${ICONS.brand}</span>
        <span>Anubis SmartHome</span>
      </a>
      <nav class="nav-links" aria-label="Điều hướng chính">
        <a href="/" class="nav-link ${activeNav === "overview" ? "active" : ""}">${ICONS.home}<span>Tổng quan</span></a>
        <a href="/rooms/living-room" class="nav-link ${activeNav === "living-room" ? "active" : ""}">${ICONS.sofa}<span>Phòng Khách</span></a>
        <a href="/rooms/bedroom" class="nav-link ${activeNav === "bedroom" ? "active" : ""}">${ICONS.bed}<span>Phòng Ngủ</span></a>
        <a href="/rooms/kitchen" class="nav-link ${activeNav === "kitchen" ? "active" : ""}">${ICONS.chef}<span>Phòng Bếp</span></a>
        ${user.loai_tk === 1 ? `<a href="/admin" class="nav-link ${activeNav === "admin" ? "active" : ""}">${ICONS.database}<span>Quản trị</span></a>` : ""}
      </nav>
      <div class="topbar-right">
        <button type="button" id="sim-mode-toggle" class="pill demo" title="Chuyển giữa chế độ Live Demo 24/7 và chỉ nhận MQTT từ mạch ESP32">
          <span class="dot"></span>
          <span id="sim-mode-label">Demo Live</span>
        </button>
        <span class="pill" title="Tài khoản đang đăng nhập">${escHtml(user.tennguoidung)} (${user.loai_tk === 1 ? "Admin" : "User"})</span>
        <button type="button" id="logout-btn" class="btn btn-sm" title="Đăng xuất">${ICONS.logout}<span>Thoát</span></button>
      </div>
    </div>
  </header>

  <main class="container">${body}</main>

  <footer class="footer">
    <span>SmartHome Fire &amp; Gas Detection · ESP32 + MQTT + Cloudflare Workers + D1</span>
    <span class="mono" id="clock-display">--:--:--</span>
  </footer>

  <div class="toast-rack" id="toast-rack" aria-live="polite"></div>

  <script>
    window.SMARTHOME = {
      user: ${JSON.stringify({ username: user.username, tennguoidung: user.tennguoidung, loai_tk: user.loai_tk })},
      simMode: localStorage.getItem('smarthome_sim_mode') !== 'mqtt_only',
      toast(msg, kind) {
        const rack = document.getElementById('toast-rack');
        if (!rack) return;
        const el = document.createElement('div');
        el.className = 'toast ' + (kind || '');
        el.textContent = msg;
        rack.appendChild(el);
        setTimeout(() => { el.remove(); }, 3200);
      }
    };

    (function initHeader() {
      function tickClock() {
        const el = document.getElementById('clock-display');
        if (el) el.textContent = new Date().toLocaleString('vi-VN', { hour12: false });
      }
      tickClock();
      setInterval(tickClock, 1000);

      const simBtn = document.getElementById('sim-mode-toggle');
      const simLabel = document.getElementById('sim-mode-label');
      function renderSimPill() {
        if (!simBtn || !simLabel) return;
        if (window.SMARTHOME.simMode) {
          simBtn.className = 'pill demo';
          simLabel.textContent = 'Demo Live';
        } else {
          simBtn.className = 'pill live';
          simLabel.textContent = 'ESP32 MQTT';
        }
      }
      renderSimPill();
      simBtn?.addEventListener('click', () => {
        window.SMARTHOME.simMode = !window.SMARTHOME.simMode;
        localStorage.setItem('smarthome_sim_mode', window.SMARTHOME.simMode ? 'demo' : 'mqtt_only');
        renderSimPill();
        window.dispatchEvent(new CustomEvent('smarthome:simmode', { detail: window.SMARTHOME.simMode }));
        window.SMARTHOME.toast(window.SMARTHOME.simMode ? 'Đã bật Live Demo 24/7' : 'Đã chuyển sang chế độ chỉ nhận ESP32 MQTT');
      });

      document.getElementById('logout-btn')?.addEventListener('click', async () => {
        await fetch('/api/auth/logout', { method: 'POST' });
        location.href = '/login';
      });
    })();
  </script>
  ${scripts}
</body>
</html>`;
}
