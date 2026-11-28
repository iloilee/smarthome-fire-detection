export const APP_CSS = `
:root {
  --bg: #f2f8f7;
  --surface: #ffffff;
  --surface-2: #e6f1ef;
  --surface-hover: #daeae7;
  --input-bg: #f8fcfb;
  --topbar-bg: rgba(255, 255, 255, 0.88);
  --border: rgba(13, 148, 136, 0.18);
  --border-strong: rgba(13, 148, 136, 0.34);
  --text: #0f292a;
  --text-muted: #4b6b6c;
  --text-dim: #6c8a8b;
  --accent: #0d9488;
  --accent-hover: #0f766e;
  --accent-fg: #ffffff;
  --accent-bg: rgba(13, 148, 136, 0.12);
  --accent-border: rgba(13, 148, 136, 0.34);
  --emerald: #059669;
  --emerald-bg: rgba(5, 150, 105, 0.12);
  --emerald-border: rgba(5, 150, 105, 0.36);
  --emerald-text: #065f46;
  --amber: #d97706;
  --amber-bg: rgba(217, 119, 6, 0.12);
  --amber-border: rgba(217, 119, 6, 0.38);
  --amber-text: #92400e;
  --danger: #dc2626;
  --danger-bg: rgba(220, 38, 38, 0.11);
  --danger-border: rgba(220, 38, 38, 0.42);
  --danger-text: #991b1b;
  --shadow: 0 12px 30px rgba(13, 148, 136, 0.10);
  --glow: 0 12px 30px rgba(13, 148, 136, 0.10);
  --scroll-thumb: #b4d2cf;
  --scroll-thumb-hover: #8bb9b5;
  --auth-aside-bg: linear-gradient(155deg, #e2f3f0 0%, #f5fbfa 100%);
  --chart-grid: rgba(15, 41, 42, 0.10);
  --chart-text: #4b6b6c;
  --radius: 14px;
  --radius-sm: 10px;
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

:root[data-theme="dark"] {
  --bg: #071316;
  --surface: #0d1f24;
  --surface-2: #122930;
  --surface-hover: #17343d;
  --input-bg: #08171b;
  --topbar-bg: rgba(7, 19, 22, 0.90);
  --border: rgba(94, 234, 212, 0.16);
  --border-strong: rgba(94, 234, 212, 0.30);
  --text: #ecfeff;
  --text-muted: #8bb3ba;
  --text-dim: #5e848c;
  --accent: #14b8a6;
  --accent-hover: #2dd4bf;
  --accent-fg: #042f2e;
  --accent-bg: rgba(20, 184, 166, 0.16);
  --accent-border: rgba(20, 184, 166, 0.38);
  --emerald: #10b981;
  --emerald-bg: rgba(16, 185, 129, 0.16);
  --emerald-border: rgba(16, 185, 129, 0.42);
  --emerald-text: #6ee7b7;
  --amber: #f59e0b;
  --amber-bg: rgba(245, 158, 11, 0.16);
  --amber-border: rgba(245, 158, 11, 0.45);
  --amber-text: #fde68a;
  --danger: #ef4444;
  --danger-bg: rgba(239, 68, 68, 0.18);
  --danger-border: rgba(239, 68, 68, 0.48);
  --danger-text: #fecaca;
  --shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
  --glow: 0 14px 36px rgba(20, 184, 166, 0.12);
  --scroll-thumb: #1d3c44;
  --scroll-thumb-hover: #2a5560;
  --auth-aside-bg: linear-gradient(155deg, #0d2228 0%, #071316 100%);
  --chart-grid: rgba(139, 179, 186, 0.14);
  --chart-text: #8bb3ba;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  min-height: 100%;
  background-color: var(--bg);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 15px;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  accent-color: var(--accent);
}

body, .panel, .topbar, .metric-box, .device-row, .scene-card, .schedule-row, .incident-item, .mobile-bottom-nav, .chart-box, .room-device-item {
  transition: background-color 200ms ease, color 180ms ease, border-color 180ms ease, box-shadow 200ms ease;
}

::selection {
  background: var(--accent-bg);
  color: var(--text);
}

::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: var(--scroll-thumb); border-radius: 99px; }
::-webkit-scrollbar-thumb:hover { background: var(--scroll-thumb-hover); }

a { color: inherit; text-decoration: none; }

button, input, select {
  font-family: inherit;
  font-size: inherit;
}

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.mono {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}

/* ===== SHELL HEADER ===== */
.topbar {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--topbar-bg);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}

.topbar-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 20px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
  font-size: 16px;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.brand-mark {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--accent-bg);
  border: 1px solid var(--accent-border);
  color: var(--accent);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1 1 auto;
  justify-content: center;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav-links::-webkit-scrollbar { display: none; }

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-muted);
  border: 1px solid transparent;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
  white-space: nowrap;
}

.nav-link:hover {
  color: var(--text);
  background: var(--surface-2);
}

.nav-link.active {
  color: var(--accent);
  background: var(--accent-bg);
  border-color: var(--accent-border);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
  white-space: nowrap;
}

.theme-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  color: var(--text);
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease, transform 120ms ease;
}

.theme-toggle-btn:hover {
  background: var(--surface-2);
  border-color: var(--accent);
}

.theme-toggle-btn:active {
  transform: translateY(1px);
}

.pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
}

.pill.live {
  color: var(--emerald-text);
  background: var(--emerald-bg);
  border-color: var(--emerald-border);
}

.pill.demo {
  color: var(--accent);
  background: var(--accent-bg);
  border-color: var(--accent-border);
}

.pill.danger {
  color: var(--danger-text);
  background: var(--danger-bg);
  border-color: var(--danger-border);
}

.pill.warning {
  color: var(--amber-text);
  background: var(--amber-bg);
  border-color: var(--amber-border);
}

/* ===== GLOBAL FIRE ALARM BANNER ===== */
.global-alarm {
  display: none;
  border-bottom: 1px solid rgba(239, 68, 68, 0.55);
  background: rgba(185, 28, 28, 0.94);
  color: #ffffff;
  padding: 12px 24px;
  backdrop-filter: blur(8px);
}

.global-alarm.warning {
  display: block;
  background: rgba(180, 83, 9, 0.94);
  border-bottom-color: rgba(245, 158, 11, 0.65);
  color: #fffbeb;
}

.global-alarm.critical {
  display: block;
  animation: alarm-pulse 1.8s ease-in-out infinite;
}

.global-alarm .pill.danger,
.global-alarm .pill.warning {
  background: rgba(0, 0, 0, 0.28);
  border-color: rgba(255, 255, 255, 0.42);
  color: #ffffff;
}

.global-alarm .btn-sm {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.35);
  color: #ffffff;
}

.global-alarm .btn-success {
  background: #059669;
  border-color: #34d399;
  color: #ffffff;
}

.global-alarm .btn-danger-solid {
  background: #991b1b;
  border-color: #fca5a5;
  color: #ffffff;
}

@keyframes alarm-pulse {
  0%, 100% { background: rgba(153, 27, 27, 0.95); }
  50% { background: rgba(220, 38, 38, 0.96); }
}

@media (prefers-reduced-motion: reduce) {
  .global-alarm.critical { animation: none; }
}

.global-alarm-inner {
  max-width: 1360px;
  margin: 0 auto;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 18px;
}

.playbook-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}

.playbook-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-muted);
}

.global-alarm .playbook-chip {
  border-color: rgba(255, 255, 255, 0.26);
  background: rgba(0, 0, 0, 0.25);
  color: #ffffff;
}

.playbook-chip.chip-done {
  background: var(--emerald-bg);
  border-color: var(--emerald-border);
  color: var(--emerald-text);
}

.global-alarm .playbook-chip.chip-done {
  background: rgba(16, 185, 129, 0.28);
  border-color: rgba(167, 243, 208, 0.65);
  color: #ecfdf5;
}

.metric-box.warning {
  background: var(--amber-bg);
  border-color: var(--amber-border);
}

.fusion-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 6px;
}

.fusion-cell {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 7px 10px;
}

.dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: var(--radius-sm);
  font-size: 13.5px;
  font-weight: 600;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease, transform 120ms ease;
}

.btn:hover:not(:disabled) {
  background: var(--surface-hover);
  border-color: var(--border-strong);
}

.btn:active:not(:disabled) { transform: translateY(1px); }
.btn:disabled { opacity: 0.45; cursor: not-allowed; }

.btn-primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-fg);
}
.btn-primary:hover:not(:disabled) {
  background: var(--accent-hover);
  border-color: var(--accent-hover);
}

.btn-success {
  background: var(--emerald-bg);
  border-color: var(--emerald-border);
  color: var(--emerald-text);
}
.btn-success:hover:not(:disabled) { background: rgba(16, 185, 129, 0.24); }

.btn-danger {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}
.btn-danger:hover:not(:disabled) { background: rgba(239, 68, 68, 0.24); }

.btn-danger-solid {
  background: #dc2626;
  border-color: #ef4444;
  color: #ffffff;
}
.btn-danger-solid:hover:not(:disabled) { background: #b91c1c; }

.btn-sm { padding: 5px 10px; font-size: 12.5px; }

/* ===== CONTAINER & HEADINGS ===== */
.container {
  max-width: 1360px;
  margin: 0 auto;
  padding: 26px 24px 48px;
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 22px;
}

.page-head h1 {
  font-size: 27px;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.2;
}

.page-sub {
  color: var(--text-muted);
  font-size: 14px;
  margin-top: 4px;
}

/* ===== PANELS / BENTO ===== */
.panel {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
}

.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.panel-title {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
}

.bento-top {
  display: grid;
  grid-template-columns: 7fr 5fr;
  gap: 20px;
  margin-bottom: 22px;
  align-items: stretch;
}

.bento-command-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  box-shadow: var(--glow);
}

.bento-command-card.alert {
  background: var(--danger-bg);
  border-color: var(--danger-border);
}

.bento-command-card.warning {
  background: var(--amber-bg);
  border-color: var(--amber-border);
}

.command-inner {
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 18px;
  align-items: center;
}

.gauge-box {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 10px 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.gauge-arc {
  transition: stroke-dashoffset 380ms cubic-bezier(0.22, 1, 0.36, 1), stroke 220ms ease;
}

.telemetry-pills {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.telemetry-pill {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
}

.telemetry-pill-label {
  font-size: 12px;
  color: var(--text-muted);
  font-weight: 500;
}

.telemetry-pill-val {
  font-size: 16px;
  font-weight: 700;
  margin-top: 2px;
}

.command-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 12px;
  border-top: 1px solid var(--border);
}

.bento-bottom {
  display: grid;
  grid-template-columns: 1fr 1.15fr;
  gap: 20px;
  align-items: start;
}

.metrics-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 14px;
  margin-bottom: 22px;
}

.metric-box {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.metric-box.alert {
  background: var(--danger-bg);
  border-color: var(--danger-border);
}

.metric-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: var(--text-muted);
  font-weight: 500;
}

.metric-value {
  font-size: 28px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.metric-foot {
  font-size: 12.5px;
  color: var(--text-dim);
}

.grid-2 {
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 20px;
  align-items: start;
}

.grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

@media (max-width: 1080px) {
  .grid-2 { grid-template-columns: 1fr; }
  .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .bento-top { grid-template-columns: 1fr; }
  .bento-bottom { grid-template-columns: 1fr; }
}

@media (max-width: 680px) {
  .grid-3 { grid-template-columns: 1fr; }
  .command-inner { grid-template-columns: 1fr; }
  .telemetry-pills { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .topbar-inner { padding: 0 14px; }
  .container { padding: 18px 14px 36px; }
}

/* ===== iOS TACTILE SWITCHES & DEVICE ROWS ===== */
.ios-switch {
  position: relative;
  width: 44px;
  height: 26px;
  border-radius: 999px;
  background: var(--surface-hover);
  border: 1px solid var(--border-strong);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 180ms ease, border-color 180ms ease, opacity 140ms ease;
}

.ios-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 999px;
  background: #ffffff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.25);
  transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
}

.ios-switch[data-on="true"] {
  background: var(--accent);
  border-color: var(--accent);
}

.ios-switch[data-on="true"]::after {
  transform: translateX(18px);
}

.ios-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.room-device-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.room-device-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 13.5px;
}

.device-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.device-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  background: var(--surface-2);
  border: 1px solid var(--border);
}

.device-info {
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
}

.device-icon {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--accent-bg);
  color: var(--accent);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.device-name {
  font-size: 14px;
  font-weight: 600;
}

.device-state {
  font-size: 12.5px;
  font-weight: 600;
}

.device-state.on { color: var(--emerald-text); }
.device-state.off { color: var(--text-muted); }

.device-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

/* ===== ALERT BANNER ===== */
.alert-banner {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 18px;
  border-radius: var(--radius);
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger-text);
  margin-bottom: 20px;
  box-shadow: 0 12px 28px rgba(220, 38, 38, 0.16);
}

.alert-banner.visible { display: flex; }

.alert-banner-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gas-meter-track {
  width: 100%;
  height: 8px;
  border-radius: 99px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  overflow: hidden;
  margin-top: 4px;
}

.gas-meter-fill {
  height: 100%;
  border-radius: 99px;
  background: var(--emerald);
  transition: width 280ms ease, background-color 280ms ease;
}

/* ===== CHARTS ===== */
.charts-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.chart-box {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px 20px;
  box-shadow: var(--shadow);
}

.chart-canvas-wrap {
  position: relative;
  height: 230px;
  width: 100%;
}

/* ===== FORMS & TABLES ===== */
.input {
  width: 100%;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--input-bg);
  color: var(--text);
  font-size: 14px;
}

.input:focus {
  border-color: var(--accent);
  outline: none;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

th, td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid var(--border);
}

th {
  background: var(--surface-2);
  color: var(--text-muted);
  font-weight: 600;
  font-size: 12.5px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

tr:last-child td { border-bottom: none; }
tr:hover td { background: var(--surface-2); }

/* ===== ADMIN LAYOUT ===== */
.admin-layout {
  display: grid;
  grid-template-columns: 230px 1fr;
  gap: 20px;
  align-items: start;
}

@media (max-width: 900px) {
  .admin-layout { grid-template-columns: 1fr; }
}

.admin-form-grid {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr auto;
  gap: 8px;
  margin-bottom: 16px;
}

.admin-form-grid-user {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr 1fr auto;
  gap: 8px;
  margin-bottom: 16px;
}

@media (max-width: 900px) {
  .admin-form-grid,
  .admin-form-grid-user {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .admin-form-grid,
  .admin-form-grid-user {
    grid-template-columns: 1fr;
  }
}

.sidebar-nav {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  box-shadow: var(--shadow);
}

.sidebar-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: background-color 140ms ease, color 140ms ease;
}

.sidebar-btn:hover { background: var(--surface-2); color: var(--text); }
.sidebar-btn.active {
  background: var(--accent-bg);
  border-color: var(--accent-border);
  color: var(--accent);
}

/* ===== TOAST ===== */
.toast-rack {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.toast {
  padding: 11px 15px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  color: var(--text);
  font-size: 13.5px;
  font-weight: 500;
  box-shadow: var(--shadow);
  animation: toast-in 180ms ease-out;
}

.toast.error { border-color: var(--danger-border); color: var(--danger-text); background: var(--surface); }
.toast.ok { border-color: var(--emerald-border); color: var(--emerald-text); background: var(--surface); }

@keyframes toast-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== LOGIN PAGE (2-COLUMN SPLIT) ===== */
.auth-shell {
  min-height: 100vh;
  position: relative;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(880px 420px at 14% 12%, var(--accent-bg), transparent 62%),
    radial-gradient(680px 380px at 86% 88%, var(--emerald-bg), transparent 62%),
    var(--bg);
}

.auth-theme-float {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 30;
}

.auth-grid {
  width: 100%;
  max-width: 980px;
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: var(--shadow);
}

@media (max-width: 820px) {
  .auth-grid { grid-template-columns: 1fr; }
  .auth-aside { border-right: none; border-bottom: 1px solid var(--border); }
}

.auth-aside {
  padding: 36px;
  background: var(--auth-aside-bg);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
}

.auth-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 14px;
}

.auth-form-pane {
  padding: 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 18px;
}

.feature-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  color: var(--text-muted);
  font-size: 14px;
}

.feature-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.feature-list svg { color: var(--accent); flex-shrink: 0; margin-top: 2px; }

.tabs {
  display: inline-flex;
  background: var(--surface-2);
  padding: 4px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.tab-btn {
  flex: 1;
  padding: 8px 14px;
  border: none;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.footer {
  max-width: 1360px;
  margin: 0 auto;
  padding: 18px 24px 32px;
  border-top: 1px solid var(--border);
  color: var(--text-dim);
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
}

/* ===== MOBILE BOTTOM NAVIGATION (PWA) ===== */
.mobile-bottom-nav {
  display: none;
}

@media (max-width: 1120px) {
  .topbar-inner { padding: 0 14px; gap: 10px; }
  .brand { font-size: 15px; }
  #theme-toggle-label,
  #logout-btn span { display: none; }
  .theme-toggle-btn { padding: 6px 8px; }
  #logout-btn { padding: 6px 8px; }
}

@media (max-width: 768px) {
  .topbar .nav-links,
  .topbar-user-pill {
    display: none;
  }

  .topbar-inner { padding: 0 12px; gap: 8px; }
  .brand { font-size: 14.5px; gap: 8px; }
  #sim-mode-toggle { padding: 4px 8px; font-size: 11.5px; }

  .mobile-bottom-nav {
    display: grid;
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 60;
    background: var(--topbar-bg);
    backdrop-filter: blur(14px);
    border-top: 1px solid var(--border);
    padding: 6px 6px max(8px, env(safe-area-inset-bottom));
    gap: 4px;
  }

  .mobile-nav-item {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 6px 4px;
    border-radius: 10px;
    color: var(--text-muted);
    font-size: 11.5px;
    font-weight: 600;
  }

  .mobile-nav-item.active {
    color: var(--accent);
    background: var(--accent-bg);
  }

  .footer {
    padding-bottom: 92px;
  }

  .toast-rack {
    bottom: 84px;
    right: 12px;
    left: 12px;
  }
}

/* ===== B2: SCENES & SCHEDULES ===== */
.automation-grid {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 20px;
  margin-bottom: 24px;
}

@media (max-width: 1020px) {
  .automation-grid { grid-template-columns: 1fr; }
}

.scene-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.scene-card {
  text-align: left;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 14px;
  color: var(--text);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
}

.scene-card:hover {
  transform: translateY(-1px);
  border-color: var(--accent-border);
  background: var(--surface-hover);
}

.scene-card.active-scene {
  background: var(--accent-bg);
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent-border) inset;
}

.scene-icon-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  flex-shrink: 0;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.schedule-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 10px;
}

.schedule-time {
  font-size: 16px;
  font-weight: 700;
  color: var(--accent);
  min-width: 54px;
}

.schedule-form {
  display: grid;
  grid-template-columns: 1.4fr 1fr 0.75fr 0.9fr auto;
  gap: 8px;
  margin-top: 12px;
}

@media (max-width: 720px) {
  .schedule-form { grid-template-columns: 1fr 1fr; }
}

/* ===== A3: INCIDENT TIMELINE & REPORTS ===== */
.incident-kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 18px;
}

@media (max-width: 820px) {
  .incident-kpi-grid { grid-template-columns: repeat(2, 1fr); }
}

.incident-timeline {
  display: flex;
  flex-direction: column;
  gap: 12px;
  position: relative;
}

.incident-item {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-left: 4px solid var(--accent);
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.incident-item.status-active, .incident-item.status-silenced { border-left-color: var(--danger); }
.incident-item.status-resolved { border-left-color: var(--emerald); }
.incident-item.status-false_alarm { border-left-color: var(--amber); }

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
}

.status-badge.active, .status-badge.silenced { background: var(--danger-bg); color: var(--danger-text); border: 1px solid var(--danger-border); }
.status-badge.resolved { background: var(--emerald-bg); color: var(--emerald-text); border: 1px solid var(--emerald-border); }
.status-badge.false_alarm { background: var(--amber-bg); color: var(--amber-text); border: 1px solid var(--amber-border); }

.incident-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 12.5px;
  color: var(--text-muted);
}

.incident-note-form {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  padding-top: 8px;
  border-top: 1px solid var(--border);
}
`;
