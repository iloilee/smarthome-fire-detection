import type { MqttCommandItem } from "./safety";
import type { SceneAction, SceneRow, ScheduleRow } from "./types";

function vnNowSql(): string {
  return "datetime('now', '+7 hours')";
}

interface DefaultSceneDef {
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  actions: SceneAction[];
}

export const DEFAULT_SCENES: DefaultSceneDef[] = [
  {
    slug: "home",
    name: "Về nhà",
    description: "Mở cửa chính, mở rèm & bật đèn, quạt, máy lạnh Phòng Khách.",
    icon: "home",
    color: "#10b981",
    actions: [
      { id_thietbi: 4, trangthai: "Mở", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "MOCUAPHONGKHACH", label: "Mở cửa chính Phòng Khách" },
      { id_thietbi: 14, trangthai: "Mở", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "MOREMPHONGKHACH", label: "Mở rèm Phòng Khách" },
      { id_thietbi: 6, trangthai: "Hoạt Động", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "BATDENPHONGKHACH", label: "Bật đèn Phòng Khách" },
      { id_thietbi: 13, trangthai: "Hoạt Động", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "BATQUATPHONGKHACH", label: "Bật quạt Phòng Khách" },
      { id_thietbi: 3, trangthai: "Hoạt Động", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "BATMAYLANHPHONGKHACH", label: "Bật máy lạnh Phòng Khách" },
    ],
  },
  {
    slug: "away",
    name: "Ra khỏi nhà",
    description: "Khóa cửa chính, đóng toàn bộ rèm và ngắt mọi đèn/quạt/máy lạnh.",
    icon: "lock",
    color: "#38bdf8",
    actions: [
      { id_thietbi: 4, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "DONGCUAPHONGKHACH", label: "Đóng cửa chính" },
      { id_thietbi: 14, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "DONGREMPHONGKHACH", label: "Đóng rèm Phòng Khách" },
      { id_thietbi: 16, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGNGU", cmd: "DONGREMPHONGNGU", label: "Đóng rèm Phòng Ngủ" },
      { id_thietbi: 6, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATDENPHONGKHACH", label: "Tắt đèn Phòng Khách" },
      { id_thietbi: 13, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATQUATPHONGKHACH", label: "Tắt quạt Phòng Khách" },
      { id_thietbi: 3, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATMAYLANHPHONGKHACH", label: "Tắt máy lạnh Phòng Khách" },
      { id_thietbi: 9, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGNGU", cmd: "TATDENPHONGNGU", label: "Tắt đèn Phòng Ngủ" },
      { id_thietbi: 15, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGNGU", cmd: "TATQUATPHONGNGU", label: "Tắt quạt Phòng Ngủ" },
      { id_thietbi: 8, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGNGU", cmd: "TATMAYLANHPHONGNGU", label: "Tắt máy lạnh Phòng Ngủ" },
      { id_thietbi: 10, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATDENPHONGBEP", label: "Tắt đèn Phòng Bếp" },
      { id_thietbi: 17, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATQUATPHONGBEP", label: "Tắt quạt Phòng Bếp" },
      { id_thietbi: 11, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATMAYLANHPHONGBEP", label: "Tắt máy lạnh Phòng Bếp" },
    ],
  },
  {
    slug: "sleep",
    name: "Đi ngủ",
    description: "Khóa cửa, đóng rèm, tắt đèn Khách/Bếp/Ngủ & bật máy lạnh Phòng Ngủ.",
    icon: "moon",
    color: "#a78bfa",
    actions: [
      { id_thietbi: 4, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "DONGCUAPHONGKHACH", label: "Khóa cửa chính" },
      { id_thietbi: 14, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "DONGREMPHONGKHACH", label: "Đóng rèm Phòng Khách" },
      { id_thietbi: 16, trangthai: "Đóng", topic: "ANUBIS_IOT/PHONGNGU", cmd: "DONGREMPHONGNGU", label: "Đóng rèm Phòng Ngủ" },
      { id_thietbi: 6, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATDENPHONGKHACH", label: "Tắt đèn Phòng Khách" },
      { id_thietbi: 13, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATQUATPHONGKHACH", label: "Tắt quạt Phòng Khách" },
      { id_thietbi: 3, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATMAYLANHPHONGKHACH", label: "Tắt máy lạnh Phòng Khách" },
      { id_thietbi: 10, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATDENPHONGBEP", label: "Tắt đèn Phòng Bếp" },
      { id_thietbi: 11, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATMAYLANHPHONGBEP", label: "Tắt máy lạnh Phòng Bếp" },
      { id_thietbi: 9, trangthai: "Tắt", topic: "ANUBIS_IOT/PHONGNGU", cmd: "TATDENPHONGNGU", label: "Tắt đèn Phòng Ngủ" },
      { id_thietbi: 8, trangthai: "Hoạt Động", topic: "ANUBIS_IOT/PHONGNGU", cmd: "BATMAYLANHPHONGNGU", label: "Bật máy lạnh Phòng Ngủ" },
      { id_thietbi: 15, trangthai: "Hoạt Động", topic: "ANUBIS_IOT/PHONGNGU", cmd: "BATQUATPHONGNGU", label: "Bật quạt Phòng Ngủ" },
    ],
  },
];

/** Ensures scenes and schedules tables exist and seeds defaults if empty. */
export async function ensureAutomationTables(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS scenes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        icon TEXT NOT NULL DEFAULT 'home',
        color TEXT NOT NULL DEFAULT '#38bdf8',
        actions_json TEXT NOT NULL DEFAULT '[]',
        last_triggered_at TEXT,
        last_triggered_by TEXT
      )`
    ),
    db.prepare(
      `CREATE TABLE IF NOT EXISTS schedules (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        scene_slug TEXT NOT NULL,
        time_hhmm TEXT NOT NULL,
        days_mask TEXT NOT NULL DEFAULT 'daily',
        enabled INTEGER NOT NULL DEFAULT 1,
        last_run_date TEXT,
        created_by TEXT NOT NULL DEFAULT 'admin',
        created_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours'))
      )`
    ),
  ]);

  const stmts: D1PreparedStatement[] = DEFAULT_SCENES.map((s) =>
    db
      .prepare("INSERT OR IGNORE INTO scenes (slug, name, description, icon, color, actions_json) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(s.slug, s.name, s.description, s.icon, s.color, JSON.stringify(s.actions))
  );
  await db.batch(stmts);

  const schCount = await db.prepare("SELECT COUNT(*) AS c FROM schedules").first<{ c: number }>();
  if ((schCount?.c ?? 0) === 0) {
    await db.batch([
      db
        .prepare("INSERT INTO schedules (name, scene_slug, time_hhmm, days_mask, enabled, created_by) VALUES (?, ?, ?, ?, 1, 'admin')")
        .bind("Rời nhà đi làm", "away", "07:30", "weekdays"),
      db
        .prepare("INSERT INTO schedules (name, scene_slug, time_hhmm, days_mask, enabled, created_by) VALUES (?, ?, ?, ?, 1, 'admin')")
        .bind("Đón về nhà buổi chiều", "home", "18:00", "daily"),
      db
        .prepare("INSERT INTO schedules (name, scene_slug, time_hhmm, days_mask, enabled, created_by) VALUES (?, ?, ?, ?, 1, 'admin')")
        .bind("Chế độ ngủ ban đêm", "sleep", "22:30", "daily"),
    ]);
  }
}

export async function listScenes(db: D1Database): Promise<SceneRow[]> {
  await ensureAutomationTables(db);
  const res = await db.prepare("SELECT * FROM scenes ORDER BY id ASC").all<SceneRow>();
  return res.results ?? [];
}

/** Activates a scene: updates D1 device states, records audit log, returns MQTT commands. */
export async function activateScene(
  db: D1Database,
  slug: string,
  username: string
): Promise<{ ok: boolean; scene?: SceneRow; commands: MqttCommandItem[]; updatedCount: number; error?: string }> {
  await ensureAutomationTables(db);
  const scene = await db.prepare("SELECT * FROM scenes WHERE slug = ? LIMIT 1").bind(slug).first<SceneRow>();
  if (!scene) return { ok: false, commands: [], updatedCount: 0, error: "Không tìm thấy ngữ cảnh." };

  let actions: SceneAction[] = [];
  try {
    const parsed = JSON.parse(scene.actions_json || "[]");
    if (Array.isArray(parsed)) actions = parsed;
  } catch {
    actions = [];
  }

  const batchStmts: D1PreparedStatement[] = actions.map((a) =>
    db.prepare("UPDATE thietbi SET trangthai = ? WHERE id_thietbi = ?").bind(a.trangthai, a.id_thietbi)
  );
  batchStmts.push(
    db.prepare(`UPDATE scenes SET last_triggered_at = ${vnNowSql()}, last_triggered_by = ? WHERE id = ?`).bind(username, scene.id)
  );
  const logDeviceId = actions[0]?.id_thietbi ?? 6;
  batchStmts.push(
    db
      .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (?, ?, ?, ${vnNowSql()})`)
      .bind(logDeviceId, username, `[SCENE: ${scene.name}] Kích hoạt đồng bộ ${actions.length} thiết bị`)
  );
  await db.batch(batchStmts);

  const updated = await db.prepare("SELECT * FROM scenes WHERE id = ?").bind(scene.id).first<SceneRow>();
  return {
    ok: true,
    scene: updated ?? scene,
    commands: actions.map((a) => ({ topic: a.topic, cmd: a.cmd })),
    updatedCount: actions.length,
  };
}

export async function listSchedules(db: D1Database): Promise<ScheduleRow[]> {
  await ensureAutomationTables(db);
  const res = await db
    .prepare(
      `SELECT sch.*, sc.name AS scene_name
       FROM schedules sch
       LEFT JOIN scenes sc ON sch.scene_slug = sc.slug
       ORDER BY sch.time_hhmm ASC, sch.id ASC`
    )
    .all<ScheduleRow>();
  return res.results ?? [];
}

export async function createSchedule(
  db: D1Database,
  input: { name: string; scene_slug: string; time_hhmm: string; days_mask: string },
  username: string
): Promise<{ ok: boolean; error?: string; schedule?: ScheduleRow }> {
  await ensureAutomationTables(db);
  const name = input.name.trim();
  const time = input.time_hhmm.trim();
  const mask = new Set(["daily", "weekdays", "weekends"]).has(input.days_mask) ? input.days_mask : "daily";
  if (!name || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return { ok: false, error: "Tên lịch và giờ (HH:MM) không hợp lệ." };
  }
  const scene = await db.prepare("SELECT slug FROM scenes WHERE slug = ? LIMIT 1").bind(input.scene_slug).first();
  if (!scene) return { ok: false, error: "Ngữ cảnh không tồn tại." };

  const ins = await db
    .prepare("INSERT INTO schedules (name, scene_slug, time_hhmm, days_mask, enabled, created_by) VALUES (?, ?, ?, ?, 1, ?)")
    .bind(name, input.scene_slug, time, mask, username)
    .run();
  const rowId = ins.meta?.last_row_id;
  const created = rowId
    ? await db
        .prepare("SELECT sch.*, sc.name AS scene_name FROM schedules sch LEFT JOIN scenes sc ON sch.scene_slug = sc.slug WHERE sch.id = ?")
        .bind(rowId)
        .first<ScheduleRow>()
    : null;
  return { ok: true, schedule: created ?? undefined };
}

export async function toggleSchedule(db: D1Database, id: number, enabled: number): Promise<void> {
  await ensureAutomationTables(db);
  await db.prepare("UPDATE schedules SET enabled = ? WHERE id = ?").bind(enabled ? 1 : 0, id).run();
}

export async function deleteSchedule(db: D1Database, id: number): Promise<void> {
  await ensureAutomationTables(db);
  await db.prepare("DELETE FROM schedules WHERE id = ?").bind(id).run();
}

function matchesDaysMask(daysMask: string, dayOfWeek: number): boolean {
  if (daysMask === "weekdays") return dayOfWeek >= 1 && dayOfWeek <= 5;
  if (daysMask === "weekends") return dayOfWeek === 0 || dayOfWeek === 6;
  return true;
}

/** Runs enabled schedules within a 5-minute cron window (Vietnam UTC+7). */
export async function runDueSchedules(db: D1Database): Promise<number> {
  await ensureAutomationTables(db);
  const vnNow = new Date(Date.now() + 7 * 3600 * 1000);
  const today = vnNow.toISOString().slice(0, 10);
  const dayOfWeek = vnNow.getUTCDay();
  const nowMinutes = vnNow.getUTCHours() * 60 + vnNow.getUTCMinutes();

  const rows = await db
    .prepare("SELECT * FROM schedules WHERE enabled = 1 AND (last_run_date IS NULL OR last_run_date != ?)")
    .bind(today)
    .all<ScheduleRow>();

  let ran = 0;
  for (const sch of rows.results ?? []) {
    if (!matchesDaysMask(sch.days_mask, dayOfWeek)) continue;
    const [hh, mm] = sch.time_hhmm.split(":").map(Number);
    const targetMin = hh * 60 + mm;
    if (nowMinutes >= targetMin && nowMinutes - targetMin <= 4) {
      await activateScene(db, sch.scene_slug, `cron:${sch.name}`);
      await db.prepare("UPDATE schedules SET last_run_date = ? WHERE id = ?").bind(today, sch.id).run();
      ran++;
    }
  }
  return ran;
}
