export const APP_CSS = `
:root {
  --bg: #0b1117;
  --surface: #111923;
  --surface-2: #17212d;
  --surface-hover: #1c2836;
  --border: rgba(148, 163, 184, 0.16);
  --border-strong: rgba(148, 163, 184, 0.30);
  --text: #f1f5f9;
  --text-muted: #94a3b8;
  --text-dim: #64748b;
  --accent: #38bdf8;
  --accent-bg: rgba(56, 189, 248, 0.12);
  --emerald: #10b981;
  --emerald-bg: rgba(16, 185, 129, 0.14);
  --amber: #f59e0b;
  --amber-bg: rgba(245, 158, 11, 0.14);
  --danger: #ef4444;
  --danger-bg: rgba(239, 68, 68, 0.16);
  --radius: 12px;
  --radius-sm: 8px;
  --shadow: 0 10px 28px rgba(0, 0, 0, 0.35);
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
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

::selection {
  background: rgba(56, 189, 248, 0.28);
  color: #ffffff;
}

::-webkit-scrollbar { width: 8px; height: 8px; }
::-webkit-scrollbar-track { background: var(--bg); }
::-webkit-scrollbar-thumb { background: #263344; border-radius: 99px; }
::-webkit-scrollbar-thumb:hover { background: #36475e; }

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
  background: rgba(11, 17, 23, 0.90);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
}

.topbar-inner {
  max-width: 1360px;
  margin: 0 auto;
  padding: 0 24px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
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
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--accent-bg);
  border: 1px solid rgba(56, 189, 248, 0.35);
  color: var(--accent);
  display: grid;
  place-items: center;
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  scrollbar-width: none;
}

.nav-links::-webkit-scrollbar { display: none; }

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  border: 1px solid transparent;
  transition: background-color 140ms ease, color 140ms ease, border-color 140ms ease;
  white-space: nowrap;
}

.nav-link:hover {
  color: var(--text);
  background: var(--surface);
}

.nav-link.active {
  color: var(--text);
  background: var(--surface-2);
  border-color: var(--border-strong);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  white-space: nowrap;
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
  color: var(--emerald);
  background: var(--emerald-bg);
  border-color: rgba(16, 185, 129, 0.35);
}

.pill.demo {
  color: var(--accent);
  background: var(--accent-bg);
  border-color: rgba(56, 189, 248, 0.35);
}

.pill.danger {
  color: #fecaca;
  background: var(--danger-bg);
  border-color: rgba(239, 68, 68, 0.5);
}

.pill.warning {
  color: #fde68a;
  background: var(--amber-bg);
  border-color: rgba(245, 158, 11, 0.5);
}

/* ===== GLOBAL FIRE ALARM BANNER ===== */
.global-alarm {
  display: none;
  border-bottom: 1px solid rgba(239, 68, 68, 0.45);
  background: rgba(127, 29, 29, 0.92);
  color: #fee2e2;
  padding: 12px 24px;
  backdrop-filter: blur(8px);
}

.global-alarm.warning {
  display: block;
  background: rgba(120, 53, 15, 0.92);
  border-bottom-color: rgba(245, 158, 11, 0.55);
  color: #fef3c7;
}

.global-alarm.critical {
  display: block;
  animation: alarm-pulse 1.8s ease-in-out infinite;
}

@keyframes alarm-pulse {
  0%, 100% { background: rgba(127, 29, 29, 0.94); }
  50% { background: rgba(185, 28, 28, 0.96); }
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
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(0, 0, 0, 0.28);
  color: inherit;
}

.playbook-chip.chip-done {
  background: rgba(16, 185, 129, 0.22);
  border-color: rgba(110, 231, 183, 0.55);
  color: #d1fae5;
}

.metric-box.warning {
  background: rgba(245, 158, 11, 0.12);
  border-color: rgba(245, 158, 11, 0.55);
}

.fusion-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 6px;
}

.fusion-cell {
  background: rgba(15, 23, 42, 0.65);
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
  background: #0284c7;
  border-color: #38bdf8;
  color: #ffffff;
}
.btn-primary:hover:not(:disabled) { background: #0369a1; }

.btn-success {
  background: rgba(16, 185, 129, 0.16);
  border-color: rgba(16, 185, 129, 0.45);
  color: #6ee7b7;
}
.btn-success:hover:not(:disabled) { background: rgba(16, 185, 129, 0.28); }

.btn-danger {
  background: rgba(239, 68, 68, 0.18);
  border-color: rgba(239, 68, 68, 0.5);
  color: #fca5a5;
}
.btn-danger:hover:not(:disabled) { background: rgba(239, 68, 68, 0.3); }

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
  padding: 28px 24px 48px;
}

.page-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}

.page-head h1 {
  font-size: 28px;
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
  font-weight: 600;
  color: var(--text);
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
  background: rgba(239, 68, 68, 0.12);
  border-color: rgba(239, 68, 68, 0.55);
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
}

@media (max-width: 720px) {
  .grid-3 { grid-template-columns: 1fr; }
  .topbar-inner { padding: 0 14px; }
  .container { padding: 20px 14px 40px; }
}

/* ===== DEVICE ROWS ===== */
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
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: rgba(148, 163, 184, 0.1);
  color: var(--text-muted);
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

.device-state.on { color: var(--emerald); }
.device-state.off { color: #f87171; }

.device-actions {
  display: flex;
  align-items: center;
  gap: 6px;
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
  background: rgba(220, 38, 38, 0.20);
  border: 1px solid rgba(239, 68, 68, 0.70);
  color: #fee2e2;
  margin-bottom: 20px;
  box-shadow: 0 12px 28px rgba(220, 38, 38, 0.25);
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
  background: #1e293b;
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
  background: #0d141c;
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
tr:hover td { background: rgba(255, 255, 255, 0.02); }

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

.sidebar-nav {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 4px;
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
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color 140ms ease, color 140ms ease;
}

.sidebar-btn:hover { background: var(--surface-2); color: var(--text); }
.sidebar-btn.active {
  background: var(--accent-bg);
  border-color: rgba(56, 189, 248, 0.35);
  color: var(--text);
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
  background: #172330;
  border: 1px solid var(--border-strong);
  color: var(--text);
  font-size: 13.5px;
  box-shadow: var(--shadow);
  animation: toast-in 180ms ease-out;
}

.toast.error { border-color: rgba(239, 68, 68, 0.65); color: #fecaca; }
.toast.ok { border-color: rgba(16, 185, 129, 0.65); color: #a7f3d0; }

@keyframes toast-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ===== LOGIN PAGE ===== */
.auth-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(900px 420px at 15% 10%, rgba(56, 189, 248, 0.12), transparent 60%),
    radial-gradient(700px 380px at 85% 90%, rgba(239, 68, 68, 0.08), transparent 60%),
    var(--bg);
}

.auth-grid {
  width: 100%;
  max-width: 940px;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  box-shadow: var(--shadow);
}

@media (max-width: 820px) {
  .auth-grid { grid-template-columns: 1fr; }
}

.auth-aside {
  padding: 36px;
  background: linear-gradient(160deg, #101b27 0%, #0b1117 100%);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 24px;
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
  background: #0d141c;
  padding: 4px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
}

.tab-btn {
  flex: 1;
  padding: 7px 14px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--text-muted);
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;
}

.tab-btn.active {
  background: var(--surface-2);
  color: var(--text);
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

.scene-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

@media (max-width: 720px) {
  .scene-grid { grid-template-columns: 1fr; }
}

.scene-card {
  text-align: left;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 14px;
  color: var(--text);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
}

.scene-card:hover {
  transform: translateY(-2px);
  border-color: rgba(56, 189, 248, 0.5);
  background: #172331;
}

.scene-card.active-scene {
  border-color: rgba(16, 185, 129, 0.7);
  box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.25) inset;
}

.scene-icon-badge {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  display: grid;
  place-items: center;
  border: 1px solid rgba(255, 255, 255, 0.12);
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

.incident-item.status-active, .incident-item.status-silenced { border-left-color: #ef4444; }
.incident-item.status-resolved { border-left-color: #10b981; }
.incident-item.status-false_alarm { border-left-color: #f59e0b; }

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 700;
}

.status-badge.active, .status-badge.silenced { background: rgba(239, 68, 68, 0.16); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.45); }
.status-badge.resolved { background: rgba(16, 185, 129, 0.15); color: #6ee7b7; border: 1px solid rgba(16, 185, 129, 0.42); }
.status-badge.false_alarm { background: rgba(245, 158, 11, 0.16); color: #fcd34d; border: 1px solid rgba(245, 158, 11, 0.45); }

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
