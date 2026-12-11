import type { SafetyStateRow, SessionUser } from "../types";
import { buildBrowserMqttConfig, type BrowserMqttConfig } from "../mqtt-config";
import { APP_CSS } from "./styles";

export const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0d2228"/>
      <stop offset="100%" stop-color="#071316"/>
    </linearGradient>
    <linearGradient id="flame" x1="32" y1="24" x2="32" y2="49" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fb923c"/>
      <stop offset="100%" stop-color="#ef4444"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#bg)" stroke="#14b8a6" stroke-opacity="0.55" stroke-width="2"/>
  <path d="M23 13a14 14 0 0 1 18 0" stroke="#14b8a6" stroke-width="2.6" stroke-linecap="round" opacity="0.9"/>
  <path d="M26.5 17.5a8.5 8.5 0 0 1 11 0" stroke="#14b8a6" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M13 31.5 32 16l19 15.5V48a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V31.5Z" fill="#0d1f24" stroke="#14b8a6" stroke-width="2.8" stroke-linejoin="round"/>
  <path d="M32.5 25c2.5 4.2 7.5 6.8 7.5 12.2a8 8 0 1 1-16 0c0-2.6 1.2-5 3.1-6.7.3 1.7 1.3 2.8 2.6 2.8 1.5 0 2.3-1.2 1.8-3-.3-1.2-.2-2.7 1-5.3Z" fill="url(#flame)"/>
  <path d="M32 35.5c1.5 1.8 3 3.2 3 5.2a3 3 0 1 1-6 0c0-1.7 1.2-3.4 3-5.2Z" fill="#fde047"/>
</svg>`;

export const THEME_INIT_SCRIPT = `<script>(function(){try{var t=localStorage.getItem('anubis_theme')||'dark';if(t==='dark'){document.documentElement.setAttribute('data-theme','dark');var m=document.getElementById('meta-theme-color');if(m)m.setAttribute('content','#071316');}}catch(e){}})();</script>`;

export const ICONS = {
  brand: `<svg width="22" height="22" viewBox="0 0 64 64" fill="none"><path d="M23 12a14 14 0 0 1 18 0" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/><path d="M26.5 17a8.5 8.5 0 0 1 11 0" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M12 31.5 32 15.5l20 16V49a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V31.5Z" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><path d="M32.5 25c2.5 4.2 7.5 6.8 7.5 12.2a8 8 0 1 1-16 0c0-2.6 1.2-5 3.1-6.7.3 1.7 1.3 2.8 2.6 2.8 1.5 0 2.3-1.2 1.8-3-.3-1.2-.2-2.7 1-5.3Z" fill="#f97316"/><path d="M32 35.5c1.5 1.8 3 3.2 3 5.2a3 3 0 1 1-6 0c0-1.7 1.2-3.4 3-5.2Z" fill="#fde047"/></svg>`,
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
  moon: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
  sun: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`,
  clock: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  download: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>`,
  printer: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`,
  clipboard: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>`,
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
  safetyState?: SafetyStateRow;
  mqttConfig?: BrowserMqttConfig;
  extraHead?: string;
  body: string;
  scripts?: string;
}

export function renderShell(opts: LayoutOptions): string {
  const { title, activeNav, user, safetyState, mqttConfig, extraHead = "", body, scripts = "" } = opts;
  const cfg = mqttConfig ?? buildBrowserMqttConfig({}, user);
  const publicMqttMeta = {
    wssUrl: cfg.wssUrl,
    prefix: cfg.prefix,
    topics: cfg.topics,
    readOnly: cfg.readOnly,
    isPublicBroker: cfg.isPublicBroker,
  };
  const initSafety: SafetyStateRow = safetyState ?? {
    id: 1,
    level: "normal",
    reason: "Môi trường ổn định",
    gas: 248,
    gas_avg: 248,
    temp: 31.2,
    temp_rate: 0,
    flame: 0,
    consecutive_high: 0,
    playbook_active: 0,
    silenced: 0,
    updated_at: "",
    updated_by: "system",
  };
  const bannerCls = initSafety.level === "critical" ? "critical" : initSafety.level === "warning" ? "warning" : "";
  const badgeText = initSafety.level === "critical" ? "KHẨN CẤP CHÁY · RÒ RỈ GAS" : "CẢNH BÁO SỚM (PRE-ALARM)";
  const chipCls = initSafety.playbook_active ? "playbook-chip chip-done" : "playbook-chip";

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escHtml(title)} · Anubis SmartHome IoT</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="shortcut icon" href="/favicon.svg" />
  <link rel="manifest" href="/manifest.webmanifest" />
  <link rel="apple-touch-icon" href="/favicon.svg" />
  <meta name="theme-color" id="meta-theme-color" content="#071316" />
  ${THEME_INIT_SCRIPT}
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Anubis IoT" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <script src="https://cdnjs.cloudflare.com/ajax/libs/paho-mqtt/1.0.1/mqttws31.min.js"></script>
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
        <button type="button" id="theme-toggle-btn" class="theme-toggle-btn" title="Chuyển chế độ Sáng / Tối" aria-label="Chuyển chế độ Sáng / Tối">
          <span id="theme-toggle-icon" style="display:inline-flex;">${ICONS.sun}</span>
          <span id="theme-toggle-label">Sáng</span>
        </button>
        <button type="button" id="sim-mode-toggle" class="pill demo" title="Chuyển giữa chế độ Live Demo 24/7 và chỉ nhận MQTT từ mạch ESP32">
          <span class="dot"></span>
          <span id="sim-mode-label">Demo Live</span>
        </button>
        <span class="pill topbar-user-pill" title="${escHtml(user.tennguoidung)} (${user.loai_tk === 1 ? "Quản trị viên" : "Người dùng"})">${user.is_demo ? (user.loai_tk === 1 ? "Demo Admin · Chỉ xem" : "Demo · Chỉ xem") : (user.loai_tk === 1 ? "Admin" : "User")}</span>
        <button type="button" id="logout-btn" class="btn btn-sm" title="Đăng xuất">${ICONS.logout}<span>Thoát</span></button>
      </div>
    </div>
  </header>

  <section id="global-alarm-banner" class="global-alarm ${bannerCls}" role="alert" aria-live="assertive">
    <div class="global-alarm-inner">
      <div style="display:flex;align-items:flex-start;gap:12px;min-width:260px;flex:1;">
        <span style="margin-top:2px;flex-shrink:0;">${ICONS.alert}</span>
        <div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span id="global-alarm-badge" class="pill ${initSafety.level === "critical" ? "danger" : "warning"}" style="font-size:11.5px;padding:2px 8px;">${badgeText}</span>
            <strong id="global-alarm-title" style="font-size:14.5px;">${escHtml(initSafety.reason)}</strong>
          </div>
          <div id="global-alarm-metrics" class="mono" style="font-size:12.5px;opacity:0.92;margin-top:4px;">
            Gas TB: ${Math.round(initSafety.gas_avg)} ppm | Nhiệt: ${Number(initSafety.temp).toFixed(1)}°C | ΔT/Δt: ${initSafety.temp_rate >= 0 ? "+" : ""}${Number(initSafety.temp_rate).toFixed(1)}°C/p | KY-026: ${initSafety.flame ? "CÓ LỬA" : "An toàn"}
          </div>
          <div class="playbook-chips" id="global-playbook-chips">
            <span id="pb-chip-fan" class="${chipCls}">Quạt hút Bếp: ${initSafety.playbook_active ? "BẬT" : "Chờ"}</span>
            <span id="pb-chip-ac" class="${chipCls}">Máy lạnh 3 phòng: ${initSafety.playbook_active ? "ĐÃ NGẮT" : "Chờ"}</span>
            <span id="pb-chip-exit" class="${chipCls}">Cửa chính &amp; Rèm thoát hiểm: ${initSafety.playbook_active ? "ĐÃ MỞ" : "Chờ"}</span>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        ${activeNav !== "kitchen" ? `<a href="/rooms/kitchen" class="btn btn-sm">Mở Phòng Bếp</a>` : ""}
        <button type="button" id="global-evacuate-btn" class="btn btn-sm btn-danger-solid">Kích hoạt sơ tán</button>
        <button type="button" id="global-ack-btn" class="btn btn-sm btn-success">Tắt còi &amp; xác nhận an toàn</button>
      </div>
    </div>
  </section>

  <main class="container">${body}</main>

  <nav class="mobile-bottom-nav" aria-label="Điều hướng di động" style="grid-template-columns:repeat(${user.loai_tk === 1 ? 5 : 4},1fr);">
    <a href="/" class="mobile-nav-item ${activeNav === "overview" ? "active" : ""}">${ICONS.home}<span>Tổng quan</span></a>
    <a href="/rooms/living-room" class="mobile-nav-item ${activeNav === "living-room" ? "active" : ""}">${ICONS.sofa}<span>Khách</span></a>
    <a href="/rooms/bedroom" class="mobile-nav-item ${activeNav === "bedroom" ? "active" : ""}">${ICONS.bed}<span>Ngủ</span></a>
    <a href="/rooms/kitchen" class="mobile-nav-item ${activeNav === "kitchen" ? "active" : ""}">${ICONS.chef}<span>Bếp</span></a>
    ${user.loai_tk === 1 ? `<a href="/admin" class="mobile-nav-item ${activeNav === "admin" ? "active" : ""}">${ICONS.database}<span>Quản trị</span></a>` : ""}
  </nav>

  <footer class="footer">
    <span>&copy; 2026 <strong>SmartHome Fire Detection</strong> - Developed by <strong>iloilee</strong></span>
    <span class="mono" id="clock-display">--:--:--</span>
  </footer>

  <div class="toast-rack" id="toast-rack" aria-live="polite"></div>

  <script>
    window.SMARTHOME = {
      user: ${JSON.stringify({ username: user.username, tennguoidung: user.tennguoidung, loai_tk: user.loai_tk, is_demo: Boolean(user.is_demo) })},
      mqtt: ${JSON.stringify(publicMqttMeta)},
      simMode: localStorage.getItem('smarthome_sim_mode') !== 'mqtt_only',
      getTheme() {
        return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      },
      toast(msg, kind) {
        const rack = document.getElementById('toast-rack');
        if (!rack) return;
        const el = document.createElement('div');
        el.className = 'toast ' + (kind || '');
        el.textContent = msg;
        rack.appendChild(el);
        setTimeout(() => { el.remove(); }, 3400);
      }
    };

    (function initGlobalHub() {
      const themeBtn = document.getElementById('theme-toggle-btn');
      const themeIcon = document.getElementById('theme-toggle-icon');
      const themeLabel = document.getElementById('theme-toggle-label');
      const metaTheme = document.getElementById('meta-theme-color');
      const SUN_SVG = ${JSON.stringify(ICONS.sun)};
      const MOON_SVG = ${JSON.stringify(ICONS.moon)};

      function renderThemeBtn() {
        const isDark = window.SMARTHOME.getTheme() === 'dark';
        if (themeIcon) themeIcon.innerHTML = isDark ? SUN_SVG : MOON_SVG;
        if (themeLabel) themeLabel.textContent = isDark ? 'Sáng' : 'Tối';
        if (metaTheme) metaTheme.setAttribute('content', isDark ? '#071316' : '#0d9488');
      }
      renderThemeBtn();

      themeBtn?.addEventListener('click', () => {
        const next = window.SMARTHOME.getTheme() === 'dark' ? 'light' : 'dark';
        if (next === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
        try { localStorage.setItem('anubis_theme', next); } catch {}
        renderThemeBtn();
        window.dispatchEvent(new CustomEvent('anubis:theme-change', { detail: next }));
      });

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

      // ===== B3: PWA Service Worker =====
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
      }

      // ===== Shared Global MQTT WSS Client =====
      const topicSubs = new Map();
      const statusListeners = new Set();
      let mqttClient = null;
      let mqttConnected = false;
      let statusState = { ok: false, text: 'Đang kết nối MQTT...' };

      function emitStatus(ok, text) {
        statusState = { ok, text };
        statusListeners.forEach((fn) => {
          try { fn(ok, text); } catch {}
        });
      }

      window.SMARTHOME_MQTT = {
        subscribeTopic(topic, handler) {
          if (!topicSubs.has(topic)) topicSubs.set(topic, new Set());
          topicSubs.get(topic).add(handler);
          if (mqttClient && mqttConnected) {
            try { mqttClient.subscribe(topic); } catch {}
          }
          return () => topicSubs.get(topic)?.delete(handler);
        },
        publish(topic, payload) {
          if (window.SMARTHOME?.user?.is_demo) {
            window.SMARTHOME.toast('Chế độ Demo chỉ cho phép xem (Read-Only)', 'error');
            return false;
          }
          if (mqttClient && mqttConnected && typeof Paho !== 'undefined') {
            try {
              const m = new Paho.MQTT.Message(payload);
              m.destinationName = topic;
              mqttClient.send(m);
              return true;
            } catch {}
          }
          return false;
        },
        onStatus(fn) {
          statusListeners.add(fn);
          try { fn(statusState.ok, statusState.text); } catch {}
          return () => statusListeners.delete(fn);
        },
        isConnected() { return mqttConnected; },
        getStatus() { return statusState; }
      };

      // ===== Global Sensor Fusion & Emergency Playbook State =====
      let currentState = ${JSON.stringify(initSafety)};
      const kitchenSamples = [];
      let alertPostInFlight = false;
      let lastAlertPostAt = 0;

      function playSirenPulse() {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (!AudioCtx) return;
          const ctx = new AudioCtx();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(760, ctx.currentTime);
          osc.frequency.setValueAtTime(980, ctx.currentTime + 0.14);
          gain.gain.value = 0.06;
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.30);
        } catch {}
      }

      setInterval(() => {
        if (currentState && currentState.level === 'critical' && !currentState.silenced) {
          playSirenPulse();
        }
      }, 2500);

      function renderGlobalBanner(st) {
        currentState = st;
        const banner = document.getElementById('global-alarm-banner');
        const badge = document.getElementById('global-alarm-badge');
        const titleEl = document.getElementById('global-alarm-title');
        const metricsEl = document.getElementById('global-alarm-metrics');
        const chipFan = document.getElementById('pb-chip-fan');
        const chipAc = document.getElementById('pb-chip-ac');
        const chipExit = document.getElementById('pb-chip-exit');

        if (banner) {
          banner.className = 'global-alarm' + (st.level === 'critical' ? ' critical' : st.level === 'warning' ? ' warning' : '');
        }
        if (badge) {
          badge.className = 'pill ' + (st.level === 'critical' ? 'danger' : 'warning');
          badge.textContent = st.level === 'critical' ? 'KHẨN CẤP CHÁY · RÒ RỈ GAS' : 'CẢNH BÁO SỚM (PRE-ALARM)';
        }
        if (titleEl) titleEl.textContent = st.reason || 'Cảnh báo an toàn';
        if (metricsEl) {
          const dt = Number(st.temp_rate || 0);
          metricsEl.textContent =
            'Gas TB: ' + Math.round(st.gas_avg || 0) + ' ppm | ' +
            'Nhiệt: ' + Number(st.temp || 0).toFixed(1) + '°C | ' +
            'ΔT/Δt: ' + (dt >= 0 ? '+' : '') + dt.toFixed(1) + '°C/p | ' +
            'KY-026: ' + (st.flame ? 'CÓ LỬA' : 'An toàn');
        }
        const pb = Boolean(st.playbook_active);
        if (chipFan) {
          chipFan.className = pb ? 'playbook-chip chip-done' : 'playbook-chip';
          chipFan.textContent = 'Quạt hút Bếp: ' + (pb ? 'BẬT' : 'Chờ');
        }
        if (chipAc) {
          chipAc.className = pb ? 'playbook-chip chip-done' : 'playbook-chip';
          chipAc.textContent = 'Máy lạnh 3 phòng: ' + (pb ? 'ĐÃ NGẮT' : 'Chờ');
        }
        if (chipExit) {
          chipExit.className = pb ? 'playbook-chip chip-done' : 'playbook-chip';
          chipExit.textContent = 'Cửa chính & Rèm thoát hiểm: ' + (pb ? 'ĐÃ MỞ' : 'Chờ');
        }
        window.dispatchEvent(new CustomEvent('smarthome:safety-update', { detail: st }));
      }

      function computeFusionSample(raw) {
        const now = Date.now();
        const gas = Number(raw.gas ?? currentState.gas ?? 248);
        const temp = Number(raw.temp ?? currentState.temp ?? 31.2);
        const flame = Number(raw.flame) === 1 ? 1 : 0;

        kitchenSamples.push({ gas, temp, ts: now });
        if (kitchenSamples.length > 6) kitchenSamples.shift();

        const computedAvg = kitchenSamples.reduce((acc, s) => acc + s.gas, 0) / kitchenSamples.length;
        const gasAvg = Number.isFinite(Number(raw.gas_avg)) ? Number(raw.gas_avg) : computedAvg;

        let computedRate = 0;
        if (kitchenSamples.length >= 2) {
          const oldest = kitchenSamples[0];
          const dtMs = Math.max(3000, now - oldest.ts);
          computedRate = ((temp - oldest.temp) * 60000) / dtMs;
        }
        const tempRate = Number.isFinite(Number(raw.temp_rate)) ? Number(raw.temp_rate) : computedRate;

        const nextHigh = gasAvg > 600 ? Math.min(10, (currentState.consecutive_high || 0) + 1) : 0;
        let level = 'normal';
        let reason = 'Môi trường ổn định (Gas < 350 ppm, Nhiệt < 38°C)';

        if (typeof raw.level === 'string' && (raw.level === 'normal' || raw.level === 'warning' || raw.level === 'critical') && raw.reason) {
          level = raw.level;
          reason = raw.reason;
        } else if (flame === 1) {
          level = 'critical';
          reason = 'Phát hiện tia lửa quang học (KY-026)';
        } else if (gasAvg > 450 && temp > 45) {
          level = 'critical';
          reason = 'Hợp nhất Gas > 450 ppm + Nhiệt độ > 45°C';
        } else if (nextHigh >= 3) {
          level = 'critical';
          reason = 'Gas trung bình > 600 ppm liên tiếp 3 chu kỳ (9s)';
        } else if (currentState.level === 'critical' && !(flame === 0 && gasAvg < 450 && temp < 42)) {
          level = 'critical';
          reason = 'Giữ cảnh báo Hysteresis (chờ Gas < 450 ppm & Nhiệt < 42°C)';
        } else if (gasAvg > 600) {
          level = 'warning';
          reason = 'Đang lọc nhiễu Gas > 600 ppm (chu kỳ ' + nextHigh + '/3)';
        } else if (tempRate >= 3.0) {
          level = 'warning';
          reason = 'Nhiệt độ tăng nhanh +' + tempRate.toFixed(1) + '°C/phút';
        } else if (gasAvg >= 350) {
          level = 'warning';
          reason = 'Cảnh báo sớm: Gas trung bình ' + Math.round(gasAvg) + ' ppm (350–600)';
        } else if (temp >= 38) {
          level = 'warning';
          reason = 'Cảnh báo sớm: Nhiệt độ bếp ' + temp.toFixed(1) + '°C';
        }

        return {
          ...currentState,
          level,
          reason,
          gas,
          gas_avg: Number(gasAvg.toFixed(1)),
          temp,
          temp_rate: Number(tempRate.toFixed(2)),
          flame,
          consecutive_high: nextHigh,
        };
      }

      async function ingestKitchenTelemetry(raw, forceSync) {
        const nextSt = computeFusionSample(raw);
        const levelChanged = nextSt.level !== currentState.level;
        renderGlobalBanner(nextSt);

        if (window.SMARTHOME?.user?.is_demo) return nextSt;

        const now = Date.now();
        if (!forceSync && !levelChanged && nextSt.level === 'normal') return nextSt;
        if (alertPostInFlight || (!forceSync && !levelChanged && now - lastAlertPostAt < 4000)) return nextSt;

        alertPostInFlight = true;
        lastAlertPostAt = now;
        try {
          const res = await fetch('/api/alerts/gas', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              gas: nextSt.gas,
              gas_avg: nextSt.gas_avg,
              temp: nextSt.temp,
              temp_rate: nextSt.temp_rate,
              flame: nextSt.flame,
              level: nextSt.level,
              reason: nextSt.reason,
              consecutive_high: nextSt.consecutive_high,
              auto_playbook: true
            })
          });
          const data = await res.json();
          if (data && data.state) renderGlobalBanner(data.state);
          if (data && Array.isArray(data.commands) && data.commands.length > 0) {
            data.commands.forEach((c) => window.SMARTHOME_MQTT.publish(c.topic, c.cmd));
            window.dispatchEvent(new CustomEvent('smarthome:playbook-applied', { detail: data.state }));
            window.SMARTHOME.toast('ĐÃ KÍCH HOẠT PLAYBOOK SƠ TÁN LIÊN PHÒNG!', 'error');
          }
        } catch {} finally {
          alertPostInFlight = false;
        }
        return currentState;
      }

      async function triggerEvacuate(reason) {
        try {
          const res = await fetch('/api/emergency/evacuate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ reason: reason || 'Kích hoạt sơ tán khẩn cấp từ bảng điều khiển' })
          });
          const data = await res.json();
          if (data && data.state) renderGlobalBanner(data.state);
          if (data && Array.isArray(data.commands)) {
            data.commands.forEach((c) => window.SMARTHOME_MQTT.publish(c.topic, c.cmd));
          }
          window.dispatchEvent(new CustomEvent('smarthome:playbook-applied', { detail: data.state }));
          window.SMARTHOME.toast('Đã kích hoạt sơ tán & đồng bộ thiết bị 3 phòng!', 'error');
        } catch {
          window.SMARTHOME.toast('Không thể kích hoạt sơ tán', 'error');
        }
      }

      async function acknowledgeEmergency(action) {
        try {
          const res = await fetch('/api/emergency/ack', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: action || 'reset' })
          });
          const data = await res.json();
          kitchenSamples.length = 0;
          if (data && data.state) renderGlobalBanner(data.state);
          if (data && Array.isArray(data.commands)) {
            data.commands.forEach((c) => window.SMARTHOME_MQTT.publish(c.topic, c.cmd));
          }
          window.dispatchEvent(new CustomEvent('smarthome:safety-reset', { detail: data.state }));
          window.SMARTHOME.toast('Đã tắt còi & xác nhận an toàn hệ thống', 'ok');
        } catch {
          window.SMARTHOME.toast('Lỗi xác nhận an toàn', 'error');
        }
      }

      window.SMARTHOME_SAFETY = {
        getState: () => currentState,
        ingestKitchenTelemetry,
        triggerEvacuate,
        acknowledgeEmergency,
        resetLocalBuffer: () => { kitchenSamples.length = 0; }
      };

      document.getElementById('global-evacuate-btn')?.addEventListener('click', () => triggerEvacuate());
      document.getElementById('global-ack-btn')?.addEventListener('click', () => acknowledgeEmergency('reset'));

      // ===== Connect Shared MQTT WSS Hub =====
      function connectSharedMqtt() {
        if (typeof Paho === 'undefined') {
          emitStatus(false, 'Live Demo (Offline MQTT)');
          return;
        }
        const MQTT_CFG = ${JSON.stringify(publicMqttMeta)};
        const MQTT_USER = ${JSON.stringify(cfg.username ?? "")};
        const MQTT_PASS = ${JSON.stringify(cfg.password ?? "")};
        try {
          mqttClient = new Paho.MQTT.Client(MQTT_CFG.wssUrl, 'anubis-hub-' + Math.random().toString(16).slice(2, 10));
          mqttClient.onConnectionLost = () => {
            mqttConnected = false;
            emitStatus(false, 'MQTT mất kết nối');
          };
          mqttClient.onMessageArrived = (msg) => {
            const topic = msg.destinationName;
            const payload = msg.payloadString;
            if (topic === MQTT_CFG.topics.kitchen && payload.trim().startsWith('{')) {
              try {
                const parsed = JSON.parse(payload);
                if (parsed && typeof parsed === 'object') {
                  ingestKitchenTelemetry(parsed, false);
                }
              } catch {}
            } else if (topic === MQTT_CFG.topics.emergency) {
              if (payload === 'EVACUATE') {
                fetch('/api/safety/state').then((r) => r.json()).then((d) => {
                  if (d && d.ok && d.state) {
                    renderGlobalBanner(d.state);
                    window.dispatchEvent(new CustomEvent('smarthome:playbook-applied', { detail: d.state }));
                  }
                }).catch(() => {});
              } else if (payload === 'CLEAR') {
                kitchenSamples.length = 0;
                fetch('/api/safety/state').then((r) => r.json()).then((d) => {
                  if (d && d.ok && d.state) renderGlobalBanner(d.state);
                }).catch(() => {});
              }
            }
            const handlers = topicSubs.get(topic);
            if (handlers) {
              handlers.forEach((fn) => {
                try { fn(payload, topic); } catch {}
              });
            }
          };
          const connectOpts = {
            useSSL: MQTT_CFG.wssUrl.startsWith('wss://'),
            timeout: 5,
            onSuccess: () => {
              mqttConnected = true;
              mqttClient.subscribe(MQTT_CFG.topics.kitchen);
              mqttClient.subscribe(MQTT_CFG.topics.emergency);
              topicSubs.forEach((_, t) => {
                try { mqttClient.subscribe(t); } catch {}
              });
              emitStatus(true, MQTT_CFG.isPublicBroker ? 'EMQX Connected (Public)' : 'MQTT TLS Connected');
            },
            onFailure: () => {
              emitStatus(false, 'Demo Mode (MQTT blocked)');
            }
          };
          if (MQTT_USER) {
            connectOpts.userName = MQTT_USER;
            connectOpts.password = MQTT_PASS;
          }
          mqttClient.connect(connectOpts);
        } catch {
          emitStatus(false, 'Demo Mode');
        }
      }
      connectSharedMqtt();

      // Fallback D1 poll every 8s to keep cross-tab safety banner synced even when MQTT WSS is blocked
      setInterval(async () => {
        try {
          const res = await fetch('/api/safety/state');
          const data = await res.json();
          if (data && data.ok && data.state) {
            const wasPlaybook = Boolean(currentState.playbook_active);
            renderGlobalBanner(data.state);
            if (!wasPlaybook && data.state.playbook_active) {
              window.dispatchEvent(new CustomEvent('smarthome:playbook-applied', { detail: data.state }));
            }
          }
        } catch {}
      }, 8000);
    })();
  </script>
  ${scripts}
</body>
</html>`;
}
