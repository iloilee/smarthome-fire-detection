import type { IncidentRow, IncidentStatus } from "./types";

const PLAYBOOK_SUMMARY_ACTIONS = [
  "Bật quạt hút Phòng Bếp (id 17)",
  "Ngắt máy lạnh 3 phòng (id 3, 8, 11)",
  "Mở cửa chính & rèm thoát hiểm (id 4, 14, 16)",
];

function vnNowSql(): string {
  return "datetime('now', '+7 hours')";
}

function escHtml(v: string): string {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escCsv(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function statusLabel(status: IncidentStatus | string): string {
  if (status === "active") return "Đang diễn ra";
  if (status === "silenced") return "Đã tắt còi (Đang theo dõi)";
  if (status === "resolved") return "Đã xử lý an toàn";
  if (status === "false_alarm") return "Báo động giả";
  return String(status);
}

/** Ensures the incidents table exists in D1 and seeds baseline drill records if empty. */
export async function ensureIncidentsTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS incidents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        status TEXT NOT NULL DEFAULT 'active',
        severity TEXT NOT NULL DEFAULT 'critical',
        room_name TEXT NOT NULL DEFAULT 'Phòng Bếp',
        reason TEXT NOT NULL,
        peak_gas REAL NOT NULL DEFAULT 0,
        peak_temp REAL NOT NULL DEFAULT 0,
        peak_temp_rate REAL NOT NULL DEFAULT 0,
        flame_detected INTEGER NOT NULL DEFAULT 0,
        playbook_actions TEXT NOT NULL DEFAULT '[]',
        started_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')),
        acknowledged_at TEXT,
        resolved_at TEXT,
        response_seconds INTEGER,
        acknowledged_by TEXT,
        resolved_by TEXT,
        note TEXT NOT NULL DEFAULT ''
      )`
    )
    .run();

  const cnt = await db.prepare("SELECT COUNT(*) AS c FROM incidents").first<{ c: number }>();
  if ((cnt?.c ?? 0) > 0) return;

  const pbJson = JSON.stringify(PLAYBOOK_SUMMARY_ACTIONS);
  await db.batch([
    db
      .prepare(
        `INSERT INTO incidents (status, severity, room_name, reason, peak_gas, peak_temp, peak_temp_rate, flame_detected, playbook_actions, started_at, acknowledged_at, resolved_at, response_seconds, acknowledged_by, resolved_by, note)
         VALUES ('resolved', 'critical', 'Phòng Bếp', ?, 742, 46.8, 4.1, 0, ?, datetime('now', '+7 hours', '-120 minutes'), datetime('now', '+7 hours', '-119 minutes', '-42 seconds'), datetime('now', '+7 hours', '-117 minutes'), 18, 'admin', 'admin', ?)`
      )
      .bind(
        "Gas trung bình > 600 ppm liên tiếp 3 chu kỳ (9s)",
        pbJson,
        "Diễn tập kiểm tra van gas bếp công nghiệp & Playbook liên phòng đạt chuẩn."
      ),
    db
      .prepare(
        `INSERT INTO incidents (status, severity, room_name, reason, peak_gas, peak_temp, peak_temp_rate, flame_detected, playbook_actions, started_at, acknowledged_at, resolved_at, response_seconds, acknowledged_by, resolved_by, note)
         VALUES ('false_alarm', 'warning', 'Phòng Bếp', ?, 618, 34.2, 0.7, 0, '[]', datetime('now', '+7 hours', '-75 minutes'), datetime('now', '+7 hours', '-74 minutes', '-48 seconds'), datetime('now', '+7 hours', '-74 minutes'), 12, 'admin', 'admin', ?)`
      )
      .bind(
        "Đang lọc nhiễu Gas > 600 ppm (chu kỳ 1/3) — Xung mồi bếp",
        "Xung nhiễu ngắn khi đánh lửa bếp gas, Sensor Fusion tự giữ ở mức cảnh báo sớm."
      ),
    db
      .prepare(
        `INSERT INTO incidents (status, severity, room_name, reason, peak_gas, peak_temp, peak_temp_rate, flame_detected, playbook_actions, started_at, acknowledged_at, resolved_at, response_seconds, acknowledged_by, resolved_by, note)
         VALUES ('resolved', 'critical', 'Phòng Bếp', ?, 512, 43.4, 3.6, 1, ?, datetime('now', '+7 hours', '-28 minutes'), datetime('now', '+7 hours', '-27 minutes', '-36 seconds'), datetime('now', '+7 hours', '-26 minutes'), 24, 'admin', 'admin', ?)`
      )
      .bind(
        "Phát hiện tia lửa quang học (KY-026)",
        pbJson,
        "Kiểm thử cảm biến hồng ngoại KY-026, tự động ngắt tải & mở cửa thoát hiểm."
      ),
  ]);
}

export interface CriticalIncidentInput {
  reason: string;
  gasAvg: number;
  temp: number;
  tempRate: number;
  flame: number;
  playbookExecuted?: boolean;
}

/** Creates an active incident or updates peak telemetry on an existing open incident. */
export async function recordIncidentOnCritical(db: D1Database, input: CriticalIncidentInput): Promise<void> {
  await ensureIncidentsTable(db);
  const open = await db
    .prepare("SELECT id, playbook_actions FROM incidents WHERE status IN ('active', 'silenced') ORDER BY id DESC LIMIT 1")
    .first<{ id: number; playbook_actions: string }>();

  const pbJson = JSON.stringify(PLAYBOOK_SUMMARY_ACTIONS);
  if (open) {
    const nextPb = input.playbookExecuted || open.playbook_actions === "[]" ? pbJson : open.playbook_actions;
    await db
      .prepare(
        `UPDATE incidents
         SET peak_gas = MAX(peak_gas, ?),
             peak_temp = MAX(peak_temp, ?),
             peak_temp_rate = MAX(peak_temp_rate, ?),
             flame_detected = MAX(flame_detected, ?),
             reason = ?,
             playbook_actions = ?
         WHERE id = ?`
      )
      .bind(input.gasAvg, input.temp, input.tempRate, input.flame, input.reason, nextPb, open.id)
      .run();
    return;
  }

  await db
    .prepare(
      `INSERT INTO incidents (status, severity, room_name, reason, peak_gas, peak_temp, peak_temp_rate, flame_detected, playbook_actions, started_at)
       VALUES ('active', 'critical', 'Phòng Bếp', ?, ?, ?, ?, ?, ?, ${vnNowSql()})`
    )
    .bind(
      input.reason,
      input.gasAvg,
      input.temp,
      input.tempRate,
      input.flame,
      input.playbookExecuted ? pbJson : "[]"
    )
    .run();
}

/** Transitions the latest open incident when an operator silences or resets the alarm. */
export async function updateActiveIncidentOnAck(
  db: D1Database,
  username: string,
  action: "silence" | "reset",
  note?: string
): Promise<void> {
  await ensureIncidentsTable(db);
  const open = await db
    .prepare("SELECT id, response_seconds, note FROM incidents WHERE status IN ('active', 'silenced') ORDER BY id DESC LIMIT 1")
    .first<{ id: number; response_seconds: number | null; note: string }>();
  if (!open) return;

  const mttrSql = `COALESCE(response_seconds, MAX(1, CAST((julianday(${vnNowSql()}) - julianday(started_at)) * 86400 AS INTEGER)))`;

  if (action === "silence") {
    await db
      .prepare(
        `UPDATE incidents
         SET status = 'silenced',
             acknowledged_at = COALESCE(acknowledged_at, ${vnNowSql()}),
             acknowledged_by = COALESCE(acknowledged_by, ?),
             response_seconds = ${mttrSql}
         WHERE id = ?`
      )
      .bind(username, open.id)
      .run();
    return;
  }

  const nextNote = (note ?? "").trim() || open.note || "Đã xác nhận hiện trường an toàn và khôi phục bình thường.";
  await db
    .prepare(
      `UPDATE incidents
       SET status = 'resolved',
           acknowledged_at = COALESCE(acknowledged_at, ${vnNowSql()}),
           acknowledged_by = COALESCE(acknowledged_by, ?),
           resolved_at = ${vnNowSql()},
           resolved_by = ?,
           response_seconds = ${mttrSql},
           note = ?
       WHERE id = ?`
    )
    .bind(username, username, nextNote, open.id)
    .run();
}

export interface IncidentSummaryStats {
  total: number;
  active: number;
  resolved: number;
  falseAlarm: number;
  avgResponseSec: number;
  maxPeakGas: number;
}

/** Lists incidents with optional status filter and computes aggregate KPIs. */
export async function listIncidents(
  db: D1Database,
  statusFilter = "all"
): Promise<{ incidents: IncidentRow[]; summary: IncidentSummaryStats }> {
  await ensureIncidentsTable(db);

  const allRes = await db.prepare("SELECT * FROM incidents ORDER BY id DESC LIMIT 100").all<IncidentRow>();
  const allRows = allRes.results ?? [];

  const mttrValues = allRows.map((r) => r.response_seconds).filter((v): v is number => typeof v === "number" && v > 0);
  const summary: IncidentSummaryStats = {
    total: allRows.length,
    active: allRows.filter((r) => r.status === "active" || r.status === "silenced").length,
    resolved: allRows.filter((r) => r.status === "resolved").length,
    falseAlarm: allRows.filter((r) => r.status === "false_alarm").length,
    avgResponseSec: mttrValues.length > 0 ? Math.round(mttrValues.reduce((a, b) => a + b, 0) / mttrValues.length) : 0,
    maxPeakGas: allRows.length > 0 ? Math.round(Math.max(...allRows.map((r) => Number(r.peak_gas || 0)))) : 0,
  };

  const validFilters = new Set(["active", "silenced", "resolved", "false_alarm"]);
  const incidents = validFilters.has(statusFilter) ? allRows.filter((r) => r.status === statusFilter) : allRows;

  return { incidents, summary };
}

/** Updates an incident's status or investigation note by ID. */
export async function updateIncidentById(
  db: D1Database,
  id: number,
  patch: { status?: IncidentStatus; note?: string },
  username: string
): Promise<boolean> {
  await ensureIncidentsTable(db);
  const existing = await db.prepare("SELECT id, status, note, response_seconds FROM incidents WHERE id = ?").bind(id).first<IncidentRow>();
  if (!existing) return false;

  const allowed = new Set<IncidentStatus>(["active", "silenced", "resolved", "false_alarm"]);
  const nextStatus = patch.status && allowed.has(patch.status) ? patch.status : existing.status;
  const nextNote = typeof patch.note === "string" ? patch.note.trim() : existing.note;

  if (nextStatus === "resolved" || nextStatus === "false_alarm") {
    await db
      .prepare(
        `UPDATE incidents
         SET status = ?,
             note = ?,
             acknowledged_at = COALESCE(acknowledged_at, ${vnNowSql()}),
             acknowledged_by = COALESCE(acknowledged_by, ?),
             resolved_at = COALESCE(resolved_at, ${vnNowSql()}),
             resolved_by = COALESCE(resolved_by, ?),
             response_seconds = COALESCE(response_seconds, MAX(1, CAST((julianday(${vnNowSql()}) - julianday(started_at)) * 86400 AS INTEGER)))
         WHERE id = ?`
      )
      .bind(nextStatus, nextNote, username, username, id)
      .run();
  } else {
    await db.prepare("UPDATE incidents SET status = ?, note = ? WHERE id = ?").bind(nextStatus, nextNote, id).run();
  }
  return true;
}

/** Deletes an incident record by ID. */
export async function deleteIncidentById(db: D1Database, id: number): Promise<void> {
  await ensureIncidentsTable(db);
  await db.prepare("DELETE FROM incidents WHERE id = ?").bind(id).run();
}

/** Exports incidents as UTF-8 BOM CSV compatible with Excel. */
export function formatIncidentsCsv(incidents: IncidentRow[]): string {
  const headers = [
    "ID",
    "Trạng thái",
    "Mức độ",
    "Khu vực",
    "Nguyên nhân Fusion",
    "Đỉnh Gas (ppm)",
    "Đỉnh Nhiệt (°C)",
    "ΔT/Δt (°C/phút)",
    "Cảm biến lửa KY-026",
    "Hành động Playbook",
    "Thời gian bắt đầu",
    "Thời gian xác nhận",
    "Thời gian xử lý xong",
    "Thời gian phản hồi MTTR (giây)",
    "Người xác nhận",
    "Người đóng hồ sơ",
    "Ghi chú",
  ];
  const lines = [headers.map(escCsv).join(",")];
  for (const r of incidents) {
    let pb = "";
    try {
      const parsed = JSON.parse(r.playbook_actions || "[]");
      pb = Array.isArray(parsed) ? parsed.join(" | ") : "";
    } catch {
      pb = r.playbook_actions || "";
    }
    lines.push(
      [
        r.id,
        statusLabel(r.status),
        r.severity.toUpperCase(),
        r.room_name,
        r.reason,
        Math.round(r.peak_gas),
        Number(r.peak_temp).toFixed(1),
        Number(r.peak_temp_rate).toFixed(1),
        r.flame_detected ? "Phát hiện lửa" : "Không",
        pb,
        r.started_at,
        r.acknowledged_at ?? "",
        r.resolved_at ?? "",
        r.response_seconds ?? "",
        r.acknowledged_by ?? "",
        r.resolved_by ?? "",
        r.note ?? "",
      ]
        .map(escCsv)
        .join(",")
    );
  }
  return "\uFEFF" + lines.join("\r\n");
}

/** Renders a clean printable HTML safety audit report supporting browser Save as PDF. */
export function renderIncidentReportHtml(
  incidents: IncidentRow[],
  summary: IncidentSummaryStats,
  generatedBy: string,
  statusFilter = "all"
): string {
  const rowsHtml = incidents
    .map((r) => {
      let pbList: string[] = [];
      try {
        const parsed = JSON.parse(r.playbook_actions || "[]");
        if (Array.isArray(parsed)) pbList = parsed;
      } catch {
        // ignore
      }
      const badgeColor =
        r.status === "resolved"
          ? "#065f46;background:#d1fae5"
          : r.status === "false_alarm"
            ? "#92400e;background:#fef3c7"
            : "#991b1b;background:#fee2e2";
      return `
        <tr>
          <td class="mono">#${r.id}</td>
          <td><span class="badge" style="color:${badgeColor};">${escHtml(statusLabel(r.status))}</span></td>
          <td>
            <strong>${escHtml(r.reason)}</strong>
            <div class="sub">${escHtml(r.room_name)} · Bắt đầu: <span class="mono">${escHtml(r.started_at)}</span></div>
            ${r.note ? `<div class="note">Ghi chú: ${escHtml(r.note)}</div>` : ""}
          </td>
          <td class="mono">
            Gas: <strong>${Math.round(r.peak_gas)} ppm</strong><br/>
            Nhiệt: ${Number(r.peak_temp).toFixed(1)}°C (ΔT ${r.peak_temp_rate >= 0 ? "+" : ""}${Number(r.peak_temp_rate).toFixed(1)}°C/p)<br/>
            KY-026: ${r.flame_detected ? "Có lửa" : "Không"}
          </td>
          <td>${pbList.length > 0 ? pbList.map((a) => `<div>• ${escHtml(a)}</div>`).join("") : '<span class="sub">Chưa kích hoạt</span>'}</td>
          <td class="mono">
            MTTR: <strong>${r.response_seconds !== null ? `${r.response_seconds}s` : "--"}</strong><br/>
            <span class="sub">${escHtml(r.resolved_by || r.acknowledged_by || "--")}</span>
          </td>
        </tr>`;
    })
    .join("");

  const nowStr = new Date(Date.now() + 7 * 3600 * 1000).toISOString().replace("T", " ").slice(0, 19);

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Báo cáo An toàn Cháy &amp; Rò rỉ Gas · Anubis SmartHome</title>
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: "Segoe UI", system-ui, -apple-system, sans-serif; background: #071316; color: #0f172a; padding: 24px; line-height: 1.5; }
    .toolbar { max-width: 1080px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; gap: 12px; color: #ecfeff; }
    .btn-row { display: flex; gap: 10px; flex-wrap: wrap; }
    .btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; border: 1px solid rgba(94,234,212,0.25); background: #0d1f24; color: #ecfeff; font-size: 13.5px; font-weight: 600; text-decoration: none; cursor: pointer; }
    .btn-primary { background: #0d9488; border-color: #0d9488; color: #ffffff; }
    .sheet { max-width: 1080px; margin: 0 auto; background: #ffffff; border-radius: 12px; padding: 32px; box-shadow: 0 20px 50px rgba(0,0,0,0.45); }
    .report-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-bottom: 18px; border-bottom: 2px solid #e2e8f0; margin-bottom: 20px; }
    .report-head h1 { font-size: 22px; color: #0f172a; margin-bottom: 4px; }
    .meta { font-size: 12.5px; color: #475569; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 22px; }
    .kpi { border: 1px solid #cbd5e1; border-radius: 8px; padding: 12px 14px; background: #f8fafc; }
    .kpi-label { font-size: 12px; color: #64748b; }
    .kpi-val { font-size: 20px; font-weight: 700; color: #0f172a; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; font-size: 12.8px; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    th { background: #f1f5f9; font-size: 11.5px; text-transform: uppercase; letter-spacing: 0.04em; color: #475569; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11.5px; font-weight: 700; white-space: nowrap; }
    .sub { font-size: 11.5px; color: #64748b; margin-top: 2px; }
    .note { font-size: 12px; color: #334155; margin-top: 4px; font-style: italic; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .toolbar { display: none !important; }
      .sheet { box-shadow: none; padding: 12px; max-width: 100%; }
    }
    @media (max-width: 720px) {
      .kpi-grid { grid-template-columns: repeat(2, 1fr); }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <div><strong>Xem trước Báo cáo PCCC</strong> · Chọn "In / Lưu PDF" để xuất file PDF</div>
    <div class="btn-row">
      <a href="/admin" class="btn">← Quay lại Quản trị</a>
      <a href="/api/admin/incidents/export?status=${encodeURIComponent(statusFilter)}" class="btn">Tải CSV</a>
      <button type="button" class="btn btn-primary" onclick="window.print()">In / Lưu PDF</button>
    </div>
  </div>

  <div class="sheet">
    <div class="report-head">
      <div>
        <h1>BÁO CÁO HỒ SƠ SỰ CỐ CHÁY &amp; RÒ RỈ KHÍ GAS</h1>
        <div class="meta">Hệ thống Anubis SmartHome IoT · Tổng hợp Sensor Fusion &amp; Cross-Room Emergency Playbook</div>
      </div>
      <div class="meta" style="text-align:right;">
        <div>Ngày xuất (UTC+7): <span class="mono">${nowStr}</span></div>
        <div>Người lập báo cáo: <strong class="mono">${escHtml(generatedBy)}</strong></div>
      </div>
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-label">Tổng số sự cố</div><div class="kpi-val mono">${summary.total}</div></div>
      <div class="kpi"><div class="kpi-label">Đã xử lý / Báo động giả</div><div class="kpi-val mono">${summary.resolved} / ${summary.falseAlarm}</div></div>
      <div class="kpi"><div class="kpi-label">MTTR trung bình</div><div class="kpi-val mono">${summary.avgResponseSec}s</div></div>
      <div class="kpi"><div class="kpi-label">Đỉnh Gas cao nhất</div><div class="kpi-val mono">${summary.maxPeakGas} ppm</div></div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Mã</th>
          <th>Trạng thái</th>
          <th>Nguyên nhân &amp; Thời điểm</th>
          <th>Chỉ số cực đại</th>
          <th>Chuỗi ứng phó Playbook</th>
          <th>Phản hồi (MTTR)</th>
        </tr>
      </thead>
      <tbody>${rowsHtml || '<tr><td colspan="6">Chưa có sự cố nào được ghi nhận.</td></tr>'}</tbody>
    </table>
  </div>
</body>
</html>`;
}
