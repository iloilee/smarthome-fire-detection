import type { SafetyLevel, SafetyStateRow } from "./types";
import { recordIncidentOnCritical, updateActiveIncidentOnAck } from "./incidents";

export const GAS_PRE_THRESHOLD = 350;
export const GAS_EMERG_THRESHOLD = 600;
export const GAS_RELEASE_THRESHOLD = 450;

export const TEMP_PRE_THRESHOLD = 38.0;
export const TEMP_EMERG_THRESHOLD = 45.0;
export const TEMP_RELEASE_THRESHOLD = 42.0;

export const TEMP_RATE_THRESHOLD = 3.0;
export const CONSECUTIVE_REQUIRED = 3;

export interface MqttCommandItem {
  topic: string;
  cmd: string;
}

export const EMERGENCY_MQTT_COMMANDS: MqttCommandItem[] = [
  { topic: "ANUBIS_IOT/PHONGBEP", cmd: "BATQUATPHONGBEP" },
  { topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATMAYLANHPHONGBEP" },
  { topic: "ANUBIS_IOT/PHONGKHACH", cmd: "TATMAYLANHPHONGKHACH" },
  { topic: "ANUBIS_IOT/PHONGNGU", cmd: "TATMAYLANHPHONGNGU" },
  { topic: "ANUBIS_IOT/PHONGKHACH", cmd: "MOCUAPHONGKHACH" },
  { topic: "ANUBIS_IOT/PHONGKHACH", cmd: "MOREMPHONGKHACH" },
  { topic: "ANUBIS_IOT/PHONGNGU", cmd: "MOREMPHONGNGU" },
  { topic: "ANUBIS_IOT/EMERGENCY", cmd: "EVACUATE" },
];

export const CLEAR_MQTT_COMMANDS: MqttCommandItem[] = [
  { topic: "ANUBIS_IOT/PHONGBEP", cmd: "TATCOIPHONGBEP" },
  { topic: "ANUBIS_IOT/EMERGENCY", cmd: "CLEAR" },
];

export interface FusionInput {
  gas: number;
  gasAvg: number;
  temp: number;
  tempRate: number;
  flame: number;
  prevLevel: SafetyLevel;
  prevConsecutiveHigh: number;
}

export interface FusionResult {
  level: SafetyLevel;
  reason: string;
  consecutiveHigh: number;
}

/**
 * Evaluates 3-level Fire & Gas Sensor Fusion with moving-average filtering,
 * rate-of-rise heat detection (dT/dt), 3-cycle gas confirmation, and hysteresis release.
 */
export function evaluateSensorFusion(input: FusionInput): FusionResult {
  const { gasAvg, temp, tempRate, flame, prevLevel, prevConsecutiveHigh } = input;
  const nextConsecutiveHigh = gasAvg > GAS_EMERG_THRESHOLD ? Math.min(10, prevConsecutiveHigh + 1) : 0;

  if (flame === 1) {
    return {
      level: "critical",
      reason: "Phát hiện tia lửa quang học (KY-026)",
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (gasAvg > GAS_RELEASE_THRESHOLD && temp > TEMP_EMERG_THRESHOLD) {
    return {
      level: "critical",
      reason: "Hợp nhất Gas > 450 ppm + Nhiệt độ > 45°C",
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (nextConsecutiveHigh >= CONSECUTIVE_REQUIRED) {
    return {
      level: "critical",
      reason: "Gas trung bình > 600 ppm liên tiếp 3 chu kỳ (9s)",
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (prevLevel === "critical" && !(flame === 0 && gasAvg < GAS_RELEASE_THRESHOLD && temp < TEMP_RELEASE_THRESHOLD)) {
    return {
      level: "critical",
      reason: "Giữ cảnh báo Hysteresis (chờ Gas < 450 ppm & Nhiệt < 42°C)",
      consecutiveHigh: nextConsecutiveHigh,
    };
  }

  if (gasAvg > GAS_EMERG_THRESHOLD) {
    return {
      level: "warning",
      reason: `Đang lọc nhiễu Gas > 600 ppm (chu kỳ ${nextConsecutiveHigh}/${CONSECUTIVE_REQUIRED})`,
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (tempRate >= TEMP_RATE_THRESHOLD) {
    return {
      level: "warning",
      reason: `Nhiệt độ tăng nhanh +${tempRate.toFixed(1)}°C/phút`,
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (gasAvg >= GAS_PRE_THRESHOLD) {
    return {
      level: "warning",
      reason: `Cảnh báo sớm: Gas trung bình ${Math.round(gasAvg)} ppm (350–600)`,
      consecutiveHigh: nextConsecutiveHigh,
    };
  }
  if (temp >= TEMP_PRE_THRESHOLD) {
    return {
      level: "warning",
      reason: `Cảnh báo sớm: Nhiệt độ bếp ${temp.toFixed(1)}°C`,
      consecutiveHigh: nextConsecutiveHigh,
    };
  }

  return {
    level: "normal",
    reason: "Môi trường ổn định (Gas < 350 ppm, Nhiệt < 38°C)",
    consecutiveHigh: nextConsecutiveHigh,
  };
}

function vnNowSql(): string {
  return "datetime('now', '+7 hours')";
}

const DEFAULT_SAFETY_STATE: SafetyStateRow = {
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

/** Ensures the singleton safety_state table and initial row exist in D1. */
export async function ensureSafetyTable(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare(
      `CREATE TABLE IF NOT EXISTS safety_state (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        level TEXT NOT NULL DEFAULT 'normal',
        reason TEXT NOT NULL DEFAULT 'Môi trường ổn định',
        gas REAL NOT NULL DEFAULT 248,
        gas_avg REAL NOT NULL DEFAULT 248,
        temp REAL NOT NULL DEFAULT 31.2,
        temp_rate REAL NOT NULL DEFAULT 0,
        flame INTEGER NOT NULL DEFAULT 0,
        consecutive_high INTEGER NOT NULL DEFAULT 0,
        playbook_active INTEGER NOT NULL DEFAULT 0,
        silenced INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')),
        updated_by TEXT NOT NULL DEFAULT 'system'
      )`
    ),
    db.prepare("INSERT OR IGNORE INTO safety_state (id) VALUES (1)"),
  ]);
}

/** Fetches the current singleton safety_state row from D1. */
export async function getSafetyState(db: D1Database): Promise<SafetyStateRow> {
  await ensureSafetyTable(db);
  const row = await db.prepare("SELECT * FROM safety_state WHERE id = 1 LIMIT 1").first<SafetyStateRow>();
  return row ?? { ...DEFAULT_SAFETY_STATE };
}

export interface SaveSafetyPayload {
  level: SafetyLevel;
  reason: string;
  gas: number;
  gasAvg: number;
  temp: number;
  tempRate: number;
  flame: number;
  consecutiveHigh: number;
  playbookActive?: number;
  silenced?: number;
  updatedBy: string;
}

/** Updates singleton safety_state row in D1. */
export async function saveSafetyState(db: D1Database, data: SaveSafetyPayload): Promise<SafetyStateRow> {
  await ensureSafetyTable(db);
  const setClauses = [
    "level = ?",
    "reason = ?",
    "gas = ?",
    "gas_avg = ?",
    "temp = ?",
    "temp_rate = ?",
    "flame = ?",
    "consecutive_high = ?",
    `updated_at = ${vnNowSql()}`,
    "updated_by = ?",
  ];
  const binds: (string | number)[] = [
    data.level,
    data.reason,
    data.gas,
    data.gasAvg,
    data.temp,
    data.tempRate,
    data.flame,
    data.consecutiveHigh,
    data.updatedBy,
  ];
  if (typeof data.playbookActive === "number") {
    setClauses.push("playbook_active = ?");
    binds.push(data.playbookActive);
  }
  if (typeof data.silenced === "number") {
    setClauses.push("silenced = ?");
    binds.push(data.silenced);
  }
  await db
    .prepare(`UPDATE safety_state SET ${setClauses.join(", ")} WHERE id = 1`)
    .bind(...binds)
    .run();
  return getSafetyState(db);
}

/** Runs the cross-room Emergency Playbook on D1 devices and records audit logs. */
export async function executeEmergencyPlaybook(
  db: D1Database,
  username: string,
  reason: string
): Promise<{ executed: boolean; commands: MqttCommandItem[]; state: SafetyStateRow }> {
  await ensureSafetyTable(db);
  await db.batch([
    db.prepare("UPDATE thietbi SET trangthai = 'Hoạt Động' WHERE id_thietbi = 17"),
    db.prepare("UPDATE thietbi SET trangthai = 'Tắt' WHERE id_thietbi IN (3, 8, 11)"),
    db.prepare("UPDATE thietbi SET trangthai = 'Mở' WHERE id_thietbi IN (4, 14, 16)"),
    db
      .prepare(`UPDATE safety_state SET playbook_active = 1, silenced = 0, updated_at = ${vnNowSql()}, updated_by = ? WHERE id = 1`)
      .bind(username),
  ]);

  const recent = await db
    .prepare(
      `SELECT lichsu_id FROM lichsuhoatdong
       WHERE hanhdong LIKE '[PLAYBOOK]%'
         AND thoigian >= datetime('now', '+7 hours', '-60 seconds')
       LIMIT 1`
    )
    .first();

  if (!recent) {
    await db.batch([
      db
        .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (17, ?, ?, ${vnNowSql()})`)
        .bind(username, `[PLAYBOOK] Bật quạt hút Bếp khẩn cấp (${reason})`),
      db
        .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (11, ?, ?, ${vnNowSql()})`)
        .bind(username, "[PLAYBOOK] Ngắt máy lạnh toàn nhà giảm nguy cơ tia lửa"),
      db
        .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (4, ?, ?, ${vnNowSql()})`)
        .bind(username, "[PLAYBOOK] Mở cửa chính & rèm thoát hiểm liên phòng"),
    ]);
  }

  const state = await getSafetyState(db);
  await recordIncidentOnCritical(db, {
    reason,
    gasAvg: state.gas_avg,
    temp: state.temp,
    tempRate: state.temp_rate,
    flame: state.flame,
    playbookExecuted: true,
  });
  return { executed: true, commands: EMERGENCY_MQTT_COMMANDS, state };
}

/** Silences alarm buzzer/siren or resets safety_state back to normal. */
export async function acknowledgeSafety(
  db: D1Database,
  username: string,
  action: "silence" | "reset"
): Promise<{ ok: boolean; commands: MqttCommandItem[]; state: SafetyStateRow }> {
  await ensureSafetyTable(db);
  if (action === "silence") {
    await db.batch([
      db
        .prepare(`UPDATE safety_state SET silenced = 1, updated_at = ${vnNowSql()}, updated_by = ? WHERE id = 1`)
        .bind(username),
      db
        .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (5, ?, 'Tắt còi cảnh báo cháy (đang theo dõi)', ${vnNowSql()})`)
        .bind(username),
    ]);
  } else {
    await db.batch([
      db
        .prepare(
          `UPDATE safety_state
           SET level = 'normal',
               reason = 'Đã xác nhận an toàn & khôi phục',
               gas = 248,
               gas_avg = 248,
               temp_rate = 0,
               flame = 0,
               consecutive_high = 0,
               playbook_active = 0,
               silenced = 0,
               updated_at = ${vnNowSql()},
               updated_by = ?
           WHERE id = 1`
        )
        .bind(username),
      db
        .prepare(`INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (5, ?, 'Xác nhận an toàn & tắt chế độ sơ tán', ${vnNowSql()})`)
        .bind(username),
    ]);
  }

  await updateActiveIncidentOnAck(db, username, action);
  const state = await getSafetyState(db);
  return { ok: true, commands: CLEAR_MQTT_COMMANDS, state };
}
