import { Hono, type Context, type Next } from "hono";
import type { ActivityLogRow, AppVariables, DeviceRow, Env, IncidentStatus, SafetyLevel, SensorPoint } from "../types";
import { rewriteTopicPrefix } from "../mqtt-config";
import {
  acknowledgeSafety,
  CLEAR_MQTT_COMMANDS,
  EMERGENCY_MQTT_COMMANDS,
  evaluateSensorFusion,
  executeEmergencyPlaybook,
  getSafetyState,
  saveSafetyState,
  type MqttCommandItem,
} from "../safety";
import {
  deleteIncidentById,
  formatIncidentsCsv,
  listIncidents,
  recordIncidentOnCritical,
  updateIncidentById,
} from "../incidents";
import {
  activateScene,
  createSchedule,
  deleteSchedule,
  listScenes,
  listSchedules,
  toggleSchedule,
} from "../automation";
import {
  clearSessionCookie,
  ensureDemoAccounts,
  hashPassword,
  requireApiAdmin,
  requireApiAuth,
  requireNonDemo,
  requireRealAdmin,
  resolveSessionSecret,
  setSessionCookie,
  signSession,
  timingSafeStringEqual,
  verifyPassword,
} from "../auth";

const ROOM_SLUG_TO_ID: Record<string, number> = {
  "living-room": 1,
  bedroom: 2,
  kitchen: 3,
  "1": 1,
  "2": 2,
  "3": 3,
};

const api = new Hono<{ Bindings: Env; Variables: AppVariables }>();

function vnNowSql(): string {
  return "datetime('now', '+7 hours')";
}

function mapCommandsWithPrefix(commands: MqttCommandItem[], topicPrefix?: string): MqttCommandItem[] {
  return commands.map((cmd) => ({ ...cmd, topic: rewriteTopicPrefix(cmd.topic, topicPrefix) }));
}

async function getRoomSummary(db: D1Database, phongId: number) {
  const devicesRes = await db
    .prepare(
      `SELECT t.id_thietbi, t.tenthietbi, t.trangthai, t.phong_id, t.type_id, p.tenphong, l.tenloai
       FROM thietbi t
       JOIN phong p ON t.phong_id = p.id_phong
       JOIN loaithietbi l ON t.type_id = l.type_id
       WHERE t.phong_id = ?
       ORDER BY t.id_thietbi ASC`
    )
    .bind(phongId)
    .all<DeviceRow>();

  const devices = devicesRes.results ?? [];
  const sensorLatest: Record<string, number | null> = { NhietDo: null, DoAm: null, Gas: null };

  for (const kind of ["NhietDo", "DoAm", "Gas"]) {
    const row = await db
      .prepare(
        `SELECT d.giatri
         FROM dulieuthuthap d
         JOIN thietbi t ON d.id_thietbi = t.id_thietbi
         WHERE t.phong_id = ? AND d.loaidulieu = ?
         ORDER BY d.thoigian DESC, d.id_dulieu DESC
         LIMIT 1`
      )
      .bind(phongId, kind)
      .first<{ giatri: number }>();
    if (row && typeof row.giatri === "number") {
      sensorLatest[kind] = row.giatri;
    }
  }

  return { devices, sensors: sensorLatest };
}

// ==================== AUTH ====================
api.post("/api/auth/login", async (c) => {
  await ensureDemoAccounts(c.env.DB, c.env, c.req.url);
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => ({} as { username?: string; password?: string }));
  const username = (body.username ?? "").trim();
  const password = body.password ?? "";
  if (!username || !password) {
    return c.json({ ok: false, error: "Vui lòng nhập tên đăng nhập và mật khẩu." }, 400);
  }

  const secret = resolveSessionSecret(c.env, c.req.url);
  if (!secret) {
    return c.json({ ok: false, error: "Hệ thống chưa cấu hình SESSION_SECRET." }, 503);
  }

  const row = await c.env.DB.prepare(
    "SELECT username, tennguoidung, matkhau_hash, loai_tk FROM taikhoan WHERE username = ? LIMIT 1"
  )
    .bind(username)
    .first<{ username: string; tennguoidung: string; matkhau_hash: string; loai_tk: number }>();

  if (!row || !(await verifyPassword(password, row.matkhau_hash))) {
    return c.json({ ok: false, error: "Tên đăng nhập hoặc mật khẩu không đúng." }, 401);
  }

  const token = await signSession(
    { username: row.username, tennguoidung: row.tennguoidung, loai_tk: row.loai_tk, is_demo: false },
    secret
  );
  setSessionCookie(c, token);
  return c.json({
    ok: true,
    user: { username: row.username, tennguoidung: row.tennguoidung, loai_tk: row.loai_tk, is_demo: false },
  });
});

api.post("/api/auth/demo", async (c) => {
  if (c.env.DEMO_MODE_ENABLED === "false" || c.env.DEMO_MODE_ENABLED === "0") {
    return c.json({ ok: false, error: "Chế độ Demo đang tạm tắt." }, 403);
  }

  const secret = resolveSessionSecret(c.env, c.req.url);
  if (!secret) {
    return c.json({ ok: false, error: "Hệ thống chưa cấu hình SESSION_SECRET." }, 503);
  }

  const body = await c.req.json<{ role?: string }>().catch(() => ({} as { role?: string }));
  const isDemoAdmin = body.role === "admin";
  const demoUser = isDemoAdmin
    ? { username: "demo-admin", tennguoidung: "Demo Quản trị (Chỉ xem)", loai_tk: 1, is_demo: true }
    : { username: "demo-user", tennguoidung: "Demo Người dùng (Chỉ xem)", loai_tk: 0, is_demo: true };

  const token = await signSession(demoUser, secret);
  setSessionCookie(c, token);
  return c.json({ ok: true, user: demoUser });
});

api.post("/api/auth/register", async (c) => {
  await ensureDemoAccounts(c.env.DB, c.env, c.req.url);
  const body = await c.req.json<{ username?: string; password?: string; tennguoidung?: string }>().catch(() => ({} as { username?: string; password?: string; tennguoidung?: string }));
  const username = (body.username ?? "").trim();
  const password = body.password ?? "";
  const tennguoidung = (body.tennguoidung ?? "").trim();

  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
    return c.json({ ok: false, error: "Tên đăng nhập từ 3-32 ký tự (chữ, số, _, ., -)." }, 400);
  }
  if (password.length < 6) {
    return c.json({ ok: false, error: "Mật khẩu phải từ 6 ký tự trở lên." }, 400);
  }
  if (!tennguoidung) {
    return c.json({ ok: false, error: "Vui lòng nhập họ tên hiển thị." }, 400);
  }

  const existing = await c.env.DB.prepare("SELECT username FROM taikhoan WHERE username = ? LIMIT 1")
    .bind(username)
    .first();
  if (existing) {
    return c.json({ ok: false, error: "Tên đăng nhập đã tồn tại." }, 409);
  }

  const hash = await hashPassword(password);
  await c.env.DB.prepare("INSERT INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, 0)")
    .bind(username, tennguoidung, hash)
    .run();

  return c.json({ ok: true, message: "Đăng ký thành công! Bạn có thể đăng nhập ngay." }, 201);
});

api.post("/api/auth/logout", (c) => {
  clearSessionCookie(c);
  return c.json({ ok: true });
});

api.get("/api/auth/me", (c) => {
  const user = c.get("user");
  if (!user) return c.json({ ok: false, user: null }, 401);
  return c.json({ ok: true, user });
});

// ==================== OVERVIEW & ROOMS ====================
api.get("/api/overview", requireApiAuth, async (c) => {
  const roomsRes = await c.env.DB.prepare("SELECT id_phong, tenphong, slug FROM phong ORDER BY id_phong ASC").all<{
    id_phong: number;
    tenphong: string;
    slug: string;
  }>();
  const rooms = await Promise.all(
    (roomsRes.results ?? []).map(async (room) => {
      const summary = await getRoomSummary(c.env.DB, room.id_phong);
      return { ...room, ...summary };
    })
  );

  const recentLogs = await c.env.DB.prepare(
    `SELECT l.lichsu_id, l.id_thietbi, l.username, l.hanhdong, l.thoigian, p.tenphong, t.tenthietbi
     FROM lichsuhoatdong l
     JOIN thietbi t ON l.id_thietbi = t.id_thietbi
     JOIN phong p ON t.phong_id = p.id_phong
     ORDER BY l.thoigian DESC, l.lichsu_id DESC
     LIMIT 8`
  ).all<ActivityLogRow>();

  return c.json({ ok: true, rooms, recentLogs: recentLogs.results ?? [] });
});

api.get("/api/rooms/:slug", requireApiAuth, async (c) => {
  const slug = c.req.param("slug") ?? "";
  const phongId = ROOM_SLUG_TO_ID[slug];
  if (!phongId) return c.json({ ok: false, error: "Không tìm thấy phòng." }, 404);

  const room = await c.env.DB.prepare("SELECT id_phong, tenphong, slug FROM phong WHERE id_phong = ?")
    .bind(phongId)
    .first<{ id_phong: number; tenphong: string; slug: string }>();
  const summary = await getRoomSummary(c.env.DB, phongId);

  const history: Record<string, SensorPoint[]> = {};
  for (const kind of ["NhietDo", "DoAm", "Gas"]) {
    const pts = await c.env.DB.prepare(
      `SELECT d.id_dulieu, d.id_thietbi, d.loaidulieu, d.giatri, d.thoigian
       FROM dulieuthuthap d
       JOIN thietbi t ON d.id_thietbi = t.id_thietbi
       WHERE t.phong_id = ? AND d.loaidulieu = ?
       ORDER BY d.thoigian DESC, d.id_dulieu DESC
       LIMIT 20`
    )
      .bind(phongId, kind)
      .all<SensorPoint>();
    history[kind] = (pts.results ?? []).reverse();
  }

  return c.json({ ok: true, room, ...summary, history });
});

api.post("/api/devices/:id/status", requireApiAuth, requireNonDemo, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ ok: false, error: "ID thiết bị không hợp lệ." }, 400);
  }
  const body = await c.req.json<{ trangthai?: string; hanhdong?: string }>().catch(() => ({} as { trangthai?: string; hanhdong?: string }));
  const trangthai = (body.trangthai ?? "").trim();
  const hanhdong = (body.hanhdong ?? "").trim();
  if (!trangthai) {
    return c.json({ ok: false, error: "Thiếu trạng thái thiết bị." }, 400);
  }

  const user = c.get("user")!;
  await c.env.DB.prepare("UPDATE thietbi SET trangthai = ? WHERE id_thietbi = ?").bind(trangthai, id).run();
  if (hanhdong) {
    await c.env.DB.prepare(
      `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (?, ?, ?, ${vnNowSql()})`
    )
      .bind(id, user.username, hanhdong)
      .run();
  }
  return c.json({ ok: true, id_thietbi: id, trangthai });
});

api.post("/api/door/verify", requireApiAuth, requireNonDemo, async (c) => {
  const body = await c.req.json<{ password?: string; phong_id?: number }>().catch(() => ({} as { password?: string; phong_id?: number }));
  const password = (body.password ?? "").trim();
  const phongId = Number(body.phong_id ?? 1);
  if (!password) {
    return c.json({ success: false, message: "Vui lòng nhập mật khẩu cửa." }, 400);
  }

  const row = await c.env.DB.prepare(
    `SELECT k.keypad
     FROM keypass k
     JOIN thietbi t ON k.id_thietbi = t.id_thietbi
     WHERE t.phong_id = ? AND t.id_thietbi = 4
     LIMIT 1`
  )
    .bind(phongId)
    .first<{ keypad: string }>();

  const user = c.get("user")!;
  if (row && (await timingSafeStringEqual(password, row.keypad))) {
    await c.env.DB.batch([
      c.env.DB.prepare("UPDATE thietbi SET trangthai = 'Mở' WHERE id_thietbi = 4"),
      c.env.DB.prepare(
        `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (4, ?, 'Nhập Mật Khẩu Thành Công', ${vnNowSql()})`
      ).bind(user.username),
    ]);
    return c.json({ success: true, message: "Mở cửa thành công!" });
  }

  await c.env.DB.prepare(
    `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (4, ?, 'Mở cửa Thất Bại', ${vnNowSql()})`
  )
    .bind(user.username)
    .run();
  return c.json({ success: false, message: "Mật khẩu cửa không đúng." });
});

api.get("/api/safety/state", requireApiAuth, async (c) => {
  const state = await getSafetyState(c.env.DB);
  return c.json({ ok: true, state });
});

api.post("/api/alerts/gas", requireApiAuth, requireNonDemo, async (c) => {
  const body = await c.req
    .json<{
      gas?: number;
      gas_avg?: number;
      temp?: number;
      temp_rate?: number;
      flame?: number;
      level?: SafetyLevel;
      reason?: string;
      consecutive_high?: number;
      auto_playbook?: boolean;
    }>()
    .catch(() => ({} as Record<string, unknown>));

  const prev = await getSafetyState(c.env.DB);
  const gas = Number.isFinite(Number(body.gas)) ? Number(body.gas) : prev.gas;
  const gasAvg = Number.isFinite(Number(body.gas_avg)) ? Number(body.gas_avg) : gas;
  const temp = Number.isFinite(Number(body.temp)) ? Number(body.temp) : prev.temp;
  const tempRate = Number.isFinite(Number(body.temp_rate)) ? Number(body.temp_rate) : 0;
  const flame = Number(body.flame) === 1 ? 1 : 0;

  let evalRes = evaluateSensorFusion({
    gas,
    gasAvg,
    temp,
    tempRate,
    flame,
    prevLevel: prev.level,
    prevConsecutiveHigh: prev.consecutive_high,
  });

  if (
    typeof body.level === "string" &&
    (body.level === "normal" || body.level === "warning" || body.level === "critical") &&
    typeof body.reason === "string" &&
    body.reason.trim().length > 0
  ) {
    // Allow pre-computed fusion telemetry only when consistent with non-critical noise guard
    if (body.level === "critical" && evalRes.level !== "critical" && prev.consecutive_high + 1 < 3 && flame === 0 && !(gasAvg > 450 && temp > 45)) {
      // Keep strict server-side false-alarm filtering
    } else {
      evalRes = {
        level: body.level,
        reason: body.reason.trim(),
        consecutiveHigh: Number.isFinite(Number(body.consecutive_high)) ? Number(body.consecutive_high) : evalRes.consecutiveHigh,
      };
    }
  }

  const user = c.get("user")!;
  let state = await saveSafetyState(c.env.DB, {
    level: evalRes.level,
    reason: evalRes.reason,
    gas,
    gasAvg,
    temp,
    tempRate,
    flame,
    consecutiveHigh: evalRes.consecutiveHigh,
    playbookActive: evalRes.level === "normal" ? 0 : prev.playbook_active,
    silenced: evalRes.level === "normal" ? 0 : prev.silenced,
    updatedBy: user.username,
  });

  if (evalRes.level === "critical") {
    const recent = await c.env.DB.prepare(
      `SELECT lichsu_id FROM lichsuhoatdong
       WHERE id_thietbi = 5 AND (hanhdong LIKE 'Cảnh báo khẩn cấp%' OR hanhdong LIKE 'Cảnh báo rò rỉ gas%')
         AND thoigian >= datetime('now', '+7 hours', '-60 seconds')
       LIMIT 1`
    ).first();

    if (!recent) {
      await c.env.DB.prepare(
        `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (5, ?, ?, ${vnNowSql()})`
      )
        .bind(
          user.username,
          `Cảnh báo khẩn cấp (${Math.round(gasAvg)} ppm, ΔT ${tempRate >= 0 ? "+" : ""}${tempRate.toFixed(1)}°C/p): ${evalRes.reason}`
        )
        .run();
    }

    let playbookExecuted = false;
    if (body.auto_playbook !== false && prev.playbook_active === 0) {
      const pb = await executeEmergencyPlaybook(c.env.DB, user.username, evalRes.reason);
      playbookExecuted = pb.executed;
      state = pb.state;
    } else {
      await recordIncidentOnCritical(c.env.DB, {
        reason: evalRes.reason,
        gasAvg,
        temp,
        tempRate,
        flame,
        playbookExecuted: false,
      });
    }

    return c.json({
      ok: true,
      alerted: !recent,
      level: evalRes.level,
      reason: evalRes.reason,
      playbookExecuted,
      commands: playbookExecuted ? mapCommandsWithPrefix(EMERGENCY_MQTT_COMMANDS, c.env.MQTT_TOPIC_PREFIX) : [],
      state,
    });
  }

  if (evalRes.level === "warning") {
    const recentWarn = await c.env.DB.prepare(
      `SELECT lichsu_id FROM lichsuhoatdong
       WHERE id_thietbi = 5 AND hanhdong LIKE 'Cảnh báo sớm%'
         AND thoigian >= datetime('now', '+7 hours', '-60 seconds')
       LIMIT 1`
    ).first();

    if (!recentWarn) {
      await c.env.DB.prepare(
        `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (5, ?, ?, ${vnNowSql()})`
      )
        .bind(user.username, `Cảnh báo sớm (${Math.round(gasAvg)} ppm): ${evalRes.reason}`)
        .run();
    }

    return c.json({
      ok: true,
      alerted: !recentWarn,
      level: evalRes.level,
      reason: evalRes.reason,
      playbookExecuted: false,
      commands: [],
      state,
    });
  }

  return c.json({
    ok: true,
    alerted: false,
    level: evalRes.level,
    reason: evalRes.reason,
    playbookExecuted: false,
    commands: [],
    state,
  });
});

api.post("/api/emergency/evacuate", requireApiAuth, requireNonDemo, async (c) => {
  const body = await c.req.json<{ reason?: string }>().catch(() => ({} as { reason?: string }));
  const reason = (body.reason ?? "").trim() || "Kích hoạt sơ tán khẩn cấp thủ công";
  const user = c.get("user")!;
  const prev = await getSafetyState(c.env.DB);
  await saveSafetyState(c.env.DB, {
    level: "critical",
    reason,
    gas: prev.gas,
    gasAvg: prev.gas_avg,
    temp: prev.temp,
    tempRate: prev.temp_rate,
    flame: prev.flame,
    consecutiveHigh: Math.max(3, prev.consecutive_high),
    updatedBy: user.username,
  });
  const pb = await executeEmergencyPlaybook(c.env.DB, user.username, reason);
  return c.json({ ok: true, commands: mapCommandsWithPrefix(pb.commands, c.env.MQTT_TOPIC_PREFIX), state: pb.state });
});

api.post("/api/emergency/ack", requireApiAuth, requireNonDemo, async (c) => {
  const body = await c.req.json<{ action?: string }>().catch(() => ({} as { action?: string }));
  const action = body.action === "silence" ? "silence" : "reset";
  const user = c.get("user")!;
  const res = await acknowledgeSafety(c.env.DB, user.username, action);
  return c.json({
    ok: res.ok,
    commands: mapCommandsWithPrefix(res.commands ?? CLEAR_MQTT_COMMANDS, c.env.MQTT_TOPIC_PREFIX),
    state: res.state,
  });
});

// ==================== SCENES & SCHEDULES (B2) ====================
api.get("/api/scenes", requireApiAuth, async (c) => {
  const scenes = await listScenes(c.env.DB);
  return c.json({ ok: true, scenes });
});

api.post("/api/scenes/:slug/activate", requireApiAuth, requireNonDemo, async (c) => {
  const slug = c.req.param("slug") ?? "";
  const user = c.get("user")!;
  const res = await activateScene(c.env.DB, slug, user.username);
  if (!res.ok) return c.json({ ok: false, error: res.error }, 404);
  return c.json({
    ok: true,
    scene: res.scene,
    commands: mapCommandsWithPrefix(res.commands, c.env.MQTT_TOPIC_PREFIX),
    updatedCount: res.updatedCount,
  });
});

api.get("/api/schedules", requireApiAuth, async (c) => {
  const schedules = await listSchedules(c.env.DB);
  return c.json({ ok: true, schedules });
});

api.post("/api/schedules", requireApiAuth, requireNonDemo, async (c) => {
  const body = await c.req
    .json<{ name?: string; scene_slug?: string; time_hhmm?: string; days_mask?: string }>()
    .catch(() => ({} as { name?: string; scene_slug?: string; time_hhmm?: string; days_mask?: string }));
  const user = c.get("user")!;
  const res = await createSchedule(
    c.env.DB,
    {
      name: body.name ?? "",
      scene_slug: body.scene_slug ?? "",
      time_hhmm: body.time_hhmm ?? "",
      days_mask: body.days_mask ?? "daily",
    },
    user.username
  );
  if (!res.ok) return c.json({ ok: false, error: res.error }, 400);
  return c.json({ ok: true, schedule: res.schedule }, 201);
});

api.patch("/api/schedules/:id", requireApiAuth, requireNonDemo, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID lịch không hợp lệ." }, 400);
  const body = await c.req
    .json<{ enabled?: number | boolean; run_now?: boolean }>()
    .catch(() => ({} as { enabled?: number | boolean; run_now?: boolean }));

  if (body.run_now) {
    const row = await c.env.DB.prepare("SELECT scene_slug, name FROM schedules WHERE id = ? LIMIT 1")
      .bind(id)
      .first<{ scene_slug: string; name: string }>();
    if (!row) return c.json({ ok: false, error: "Không tìm thấy lịch." }, 404);
    const user = c.get("user")!;
    const res = await activateScene(c.env.DB, row.scene_slug, `${user.username} (lịch: ${row.name})`);
    return c.json({
      ok: res.ok,
      scene: res.scene,
      commands: mapCommandsWithPrefix(res.commands, c.env.MQTT_TOPIC_PREFIX),
      updatedCount: res.updatedCount,
    });
  }

  await toggleSchedule(c.env.DB, id, body.enabled ? 1 : 0);
  return c.json({ ok: true });
});

api.delete("/api/schedules/:id", requireApiAuth, requireNonDemo, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID lịch không hợp lệ." }, 400);
  await deleteSchedule(c.env.DB, id);
  return c.json({ ok: true });
});

// ==================== ADMIN INCIDENTS & REPORTS (A3) ====================
api.get("/api/admin/incidents", requireApiAdmin, async (c) => {
  const status = c.req.query("status") || "all";
  const data = await listIncidents(c.env.DB, status);
  return c.json({ ok: true, ...data });
});

api.get("/api/admin/incidents/export", requireApiAdmin, async (c) => {
  const status = c.req.query("status") || "all";
  const { incidents } = await listIncidents(c.env.DB, status);
  const csv = formatIncidentsCsv(incidents);
  return c.body(csv, 200, {
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="anubis-incidents-${new Date().toISOString().slice(0, 10)}.csv"`,
  });
});

api.patch("/api/admin/incidents/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID sự cố không hợp lệ." }, 400);
  const body = await c.req
    .json<{ status?: IncidentStatus; note?: string }>()
    .catch(() => ({} as { status?: IncidentStatus; note?: string }));
  const user = c.get("user")!;
  const updated = await updateIncidentById(c.env.DB, id, { status: body.status, note: body.note }, user.username);
  if (!updated) return c.json({ ok: false, error: "Không tìm thấy sự cố." }, 404);
  return c.json({ ok: true });
});

api.delete("/api/admin/incidents/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID sự cố không hợp lệ." }, 400);
  await deleteIncidentById(c.env.DB, id);
  return c.json({ ok: true });
});

// ==================== ADMIN APIs ====================
api.get("/api/admin/sensors", requireApiAdmin, async (c) => {
  const type = c.req.query("type") || "Gas";
  const page = Math.max(1, Number(c.req.query("page") || 1));
  const limit = 12;
  const offset = (page - 1) * limit;

  const allowed = new Set(["NhietDo", "DoAm", "Gas"]);
  const filterType = allowed.has(type) ? type : "Gas";

  const countRow = await c.env.DB.prepare("SELECT COUNT(*) AS total FROM dulieuthuthap WHERE loaidulieu = ?")
    .bind(filterType)
    .first<{ total: number }>();

  const rowsRes = await c.env.DB.prepare(
    `SELECT d.id_dulieu, d.id_thietbi, d.loaidulieu, d.giatri, d.thoigian, p.tenphong
     FROM dulieuthuthap d
     JOIN thietbi t ON d.id_thietbi = t.id_thietbi
     JOIN phong p ON t.phong_id = p.id_phong
     WHERE d.loaidulieu = ?
     ORDER BY d.thoigian DESC, d.id_dulieu DESC
     LIMIT ? OFFSET ?`
  )
    .bind(filterType, limit, offset)
    .all<SensorPoint>();

  const chartRes = await c.env.DB.prepare(
    `SELECT d.id_dulieu, d.id_thietbi, d.loaidulieu, d.giatri, d.thoigian, p.tenphong
     FROM dulieuthuthap d
     JOIN thietbi t ON d.id_thietbi = t.id_thietbi
     JOIN phong p ON t.phong_id = p.id_phong
     WHERE d.loaidulieu = ?
     ORDER BY d.thoigian DESC, d.id_dulieu DESC
     LIMIT 30`
  )
    .bind(filterType)
    .all<SensorPoint>();

  return c.json({
    ok: true,
    type: filterType,
    page,
    total: countRow?.total ?? 0,
    totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    rows: rowsRes.results ?? [],
    chart: (chartRes.results ?? []).reverse(),
  });
});

api.put("/api/admin/sensors/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json<{ giatri?: number }>().catch(() => ({} as { giatri?: number }));
  const giatri = Number(body.giatri);
  if (!Number.isInteger(id) || !Number.isFinite(giatri)) {
    return c.json({ ok: false, error: "Dữ liệu không hợp lệ." }, 400);
  }
  await c.env.DB.prepare("UPDATE dulieuthuthap SET giatri = ? WHERE id_dulieu = ?").bind(giatri, id).run();
  return c.json({ ok: true });
});

api.delete("/api/admin/sensors/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID không hợp lệ." }, 400);
  await c.env.DB.prepare("DELETE FROM dulieuthuthap WHERE id_dulieu = ?").bind(id).run();
  return c.json({ ok: true });
});

api.get("/api/admin/logs", requireApiAdmin, async (c) => {
  const category = c.req.query("category") || "all";
  const page = Math.max(1, Number(c.req.query("page") || 1));
  const limit = 12;
  const offset = (page - 1) * limit;

  let where = "1=1";
  if (category === "den") where = "l.id_thietbi IN (6, 9, 10)";
  else if (category === "maylanh") where = "l.id_thietbi IN (3, 8, 11)";
  else if (category === "keypad") where = "l.id_thietbi = 4";
  else if (category === "gas") where = "l.id_thietbi = 5";

  const countRow = await c.env.DB.prepare(`SELECT COUNT(*) AS total FROM lichsuhoatdong l WHERE ${where}`).first<{ total: number }>();
  const rowsRes = await c.env.DB.prepare(
    `SELECT l.lichsu_id, l.id_thietbi, l.username, l.hanhdong, l.thoigian, p.tenphong, t.tenthietbi
     FROM lichsuhoatdong l
     JOIN thietbi t ON l.id_thietbi = t.id_thietbi
     JOIN phong p ON t.phong_id = p.id_phong
     WHERE ${where}
     ORDER BY l.thoigian DESC, l.lichsu_id DESC
     LIMIT ? OFFSET ?`
  )
    .bind(limit, offset)
    .all<ActivityLogRow>();

  return c.json({
    ok: true,
    page,
    total: countRow?.total ?? 0,
    totalPages: Math.max(1, Math.ceil((countRow?.total ?? 0) / limit)),
    rows: rowsRes.results ?? [],
  });
});

api.delete("/api/admin/logs/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID không hợp lệ." }, 400);
  await c.env.DB.prepare("DELETE FROM lichsuhoatdong WHERE lichsu_id = ?").bind(id).run();
  return c.json({ ok: true });
});

api.get("/api/admin/devices", requireApiAdmin, async (c) => {
  const [devices, rooms, types] = await Promise.all([
    c.env.DB.prepare(
      `SELECT t.id_thietbi, t.tenthietbi, t.trangthai, t.phong_id, t.type_id, p.tenphong, l.tenloai
       FROM thietbi t
       JOIN phong p ON t.phong_id = p.id_phong
       JOIN loaithietbi l ON t.type_id = l.type_id
       ORDER BY t.id_thietbi ASC`
    ).all<DeviceRow>(),
    c.env.DB.prepare("SELECT id_phong, tenphong FROM phong ORDER BY id_phong ASC").all(),
    c.env.DB.prepare("SELECT type_id, tenloai FROM loaithietbi ORDER BY type_id ASC").all(),
  ]);
  return c.json({
    ok: true,
    devices: devices.results ?? [],
    rooms: rooms.results ?? [],
    types: types.results ?? [],
  });
});

api.post("/api/admin/devices", requireApiAdmin, async (c) => {
  const body = await c.req.json<{ tenthietbi?: string; trangthai?: string; phong_id?: number; type_id?: number }>().catch(() => ({} as { tenthietbi?: string; trangthai?: string; phong_id?: number; type_id?: number }));
  const tenthietbi = (body.tenthietbi ?? "").trim();
  const trangthai = (body.trangthai ?? "Tắt").trim();
  const phongId = Number(body.phong_id);
  const typeId = Number(body.type_id);
  if (!tenthietbi || !Number.isInteger(phongId) || !Number.isInteger(typeId)) {
    return c.json({ ok: false, error: "Thiếu thông tin thiết bị." }, 400);
  }
  await c.env.DB.prepare("INSERT INTO thietbi (tenthietbi, trangthai, phong_id, type_id) VALUES (?, ?, ?, ?)")
    .bind(tenthietbi, trangthai, phongId, typeId)
    .run();
  return c.json({ ok: true }, 201);
});

api.put("/api/admin/devices/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json<{ tenthietbi?: string; trangthai?: string; phong_id?: number; type_id?: number }>().catch(() => ({} as { tenthietbi?: string; trangthai?: string; phong_id?: number; type_id?: number }));
  const tenthietbi = (body.tenthietbi ?? "").trim();
  const trangthai = (body.trangthai ?? "Tắt").trim();
  const phongId = Number(body.phong_id);
  const typeId = Number(body.type_id);
  if (!Number.isInteger(id) || !tenthietbi || !Number.isInteger(phongId) || !Number.isInteger(typeId)) {
    return c.json({ ok: false, error: "Thông tin cập nhật không hợp lệ." }, 400);
  }
  await c.env.DB.prepare("UPDATE thietbi SET tenthietbi = ?, trangthai = ?, phong_id = ?, type_id = ? WHERE id_thietbi = ?")
    .bind(tenthietbi, trangthai, phongId, typeId, id)
    .run();
  return c.json({ ok: true });
});

api.delete("/api/admin/devices/:id", requireApiAdmin, async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id)) return c.json({ ok: false, error: "ID không hợp lệ." }, 400);
  if (id <= 17) {
    return c.json({ ok: false, error: "Không thể xóa thiết bị hệ thống mặc định (chỉ xóa thiết bị tạo thêm)." }, 400);
  }
  await c.env.DB.prepare("DELETE FROM thietbi WHERE id_thietbi = ?").bind(id).run();
  return c.json({ ok: true });
});

api.get("/api/admin/users", requireRealAdmin, async (c) => {
  const usersRes = await c.env.DB.prepare(
    "SELECT username, tennguoidung, loai_tk, created_at FROM taikhoan ORDER BY loai_tk DESC, username ASC"
  ).all();
  return c.json({ ok: true, users: usersRes.results ?? [] });
});

api.post("/api/admin/users", requireApiAdmin, async (c) => {
  const body = await c.req.json<{ username?: string; tennguoidung?: string; password?: string; loai_tk?: number }>().catch(() => ({} as { username?: string; tennguoidung?: string; password?: string; loai_tk?: number }));
  const username = (body.username ?? "").trim();
  const tennguoidung = (body.tennguoidung ?? "").trim();
  const password = body.password ?? "";
  const loaiTk = Number(body.loai_tk) === 1 ? 1 : 0;

  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username) || !tennguoidung || password.length < 6) {
    return c.json({ ok: false, error: "Username (3-32 ký tự), họ tên và mật khẩu (>= 6 ký tự) là bắt buộc." }, 400);
  }
  const exists = await c.env.DB.prepare("SELECT username FROM taikhoan WHERE username = ?").bind(username).first();
  if (exists) return c.json({ ok: false, error: "Tài khoản đã tồn tại." }, 409);

  const hash = await hashPassword(password);
  await c.env.DB.prepare("INSERT INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
    .bind(username, tennguoidung, hash, loaiTk)
    .run();
  return c.json({ ok: true }, 201);
});

api.delete("/api/admin/users/:username", requireApiAdmin, async (c) => {
  const username = c.req.param("username");
  if (username === "admin" || username === "user") {
    return c.json({ ok: false, error: "Không thể xóa tài khoản Demo mặc định." }, 400);
  }
  await c.env.DB.prepare("DELETE FROM taikhoan WHERE username = ?").bind(username).run();
  return c.json({ ok: true });
});

// ==================== LEGACY ESP32 HTTP INGEST ====================
async function requireDeviceIngestAuth(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  if (c.env.LEGACY_INGEST_ENABLED === "false" || c.env.LEGACY_INGEST_ENABLED === "0") {
    return c.text("Legacy ingest disabled", 403);
  }

  const expectedToken = (c.env.DEVICE_INGEST_TOKEN ?? "").trim();
  if (!expectedToken) {
    return c.text("DEVICE_INGEST_TOKEN is not configured", 503);
  }

  const authHeader = c.req.header("authorization") ?? "";
  const bearerToken = authHeader.toLowerCase().startsWith("bearer ") ? authHeader.slice(7).trim() : "";
  const providedToken = (c.req.header("x-device-token") ?? bearerToken ?? c.req.query("token") ?? "").trim();

  if (!providedToken || !(await timingSafeStringEqual(providedToken, expectedToken))) {
    return c.text("Unauthorized device token", 401);
  }

  await next();
}

api.get("/GetPhongKhach.php", requireDeviceIngestAuth, async (c) => {
  const temp = c.req.query("temp");
  const humi = c.req.query("humi");
  const pass = c.req.query("pass");

  if (pass !== undefined && c.env.ALLOW_LEGACY_KEYPAD_QUERY !== "true") {
    return c.text("Keypad verification via GET query is disabled. Use POST /api/door/verify.", 403);
  }

  const stmts: D1PreparedStatement[] = [];
  if (temp !== undefined && Number.isFinite(Number(temp))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (1, 'NhietDo', ?, ${vnNowSql()})`).bind(Number(temp))
    );
  }
  if (humi !== undefined && Number.isFinite(Number(humi))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (1, 'DoAm', ?, ${vnNowSql()})`).bind(Number(humi))
    );
  }
  if (stmts.length > 0) await c.env.DB.batch(stmts);

  let out = "✅ Du lieu duoc ghi thanh cong!";
  if (pass !== undefined) {
    const failedCountRow = await c.env.DB.prepare(
      `SELECT COUNT(*) AS cnt FROM lichsuhoatdong
       WHERE id_thietbi = 4 AND hanhdong = 'Mở cửa Thất Bại (ESP32)'
         AND thoigian >= datetime('now', '+7 hours', '-10 minutes')`
    ).first<{ cnt: number }>();

    if ((failedCountRow?.cnt ?? 0) >= 5) {
      return c.text("TOO_MANY_ATTEMPTS", 429);
    }

    const row = await c.env.DB.prepare("SELECT keypad FROM keypass WHERE id_thietbi = 4 LIMIT 1")
      .first<{ keypad: string }>();
    const valid = Boolean(row && (await timingSafeStringEqual(pass, row.keypad)));

    if (!valid) {
      await c.env.DB.prepare(
        `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (4, 'esp32-khach', 'Mở cửa Thất Bại (ESP32)', ${vnNowSql()})`
      ).run();
    }
    out += valid ? "OK" : "INVALID";
  }
  return c.text(out);
});

api.get("/GetPhongNgu.php", requireDeviceIngestAuth, async (c) => {
  const temp = c.req.query("temp");
  const humi = c.req.query("humi");
  const stmts: D1PreparedStatement[] = [];
  if (temp !== undefined && Number.isFinite(Number(temp))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (7, 'NhietDo', ?, ${vnNowSql()})`).bind(Number(temp))
    );
  }
  if (humi !== undefined && Number.isFinite(Number(humi))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (7, 'DoAm', ?, ${vnNowSql()})`).bind(Number(humi))
    );
  }
  if (stmts.length > 0) await c.env.DB.batch(stmts);
  return c.text("✅ Du lieu duoc ghi thanh cong!");
});

api.get("/GetPhongBep.php", requireDeviceIngestAuth, async (c) => {
  const tempQ = c.req.query("temp");
  const humiQ = c.req.query("humi");
  const gasQ = c.req.query("gas");
  const gasAvgQ = c.req.query("gas_avg");
  const tempRateQ = c.req.query("temp_rate");
  const flameQ = c.req.query("flame");

  const stmts: D1PreparedStatement[] = [];
  if (tempQ !== undefined && Number.isFinite(Number(tempQ))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (12, 'NhietDo', ?, ${vnNowSql()})`).bind(Number(tempQ))
    );
  }
  if (humiQ !== undefined && Number.isFinite(Number(humiQ))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (12, 'DoAm', ?, ${vnNowSql()})`).bind(Number(humiQ))
    );
  }
  if (gasQ !== undefined && Number.isFinite(Number(gasQ))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (5, 'Gas', ?, ${vnNowSql()})`).bind(Number(gasQ))
    );
  }
  if (stmts.length > 0) await c.env.DB.batch(stmts);

  let levelOut = "normal";
  let playbookActive = false;

  if (gasQ !== undefined || tempQ !== undefined) {
    const prev = await getSafetyState(c.env.DB);
    const gas = gasQ !== undefined && Number.isFinite(Number(gasQ)) ? Number(gasQ) : prev.gas;
    const temp = tempQ !== undefined && Number.isFinite(Number(tempQ)) ? Number(tempQ) : prev.temp;
    const flame = Number(flameQ) === 1 ? 1 : 0;

    let gasAvg = gasAvgQ !== undefined && Number.isFinite(Number(gasAvgQ)) ? Number(gasAvgQ) : NaN;
    if (!Number.isFinite(gasAvg)) {
      const recentGas = await c.env.DB.prepare(
        "SELECT giatri FROM dulieuthuthap WHERE id_thietbi = 5 AND loaidulieu = 'Gas' ORDER BY id_dulieu DESC LIMIT 5"
      ).all<{ giatri: number }>();
      const vals = (recentGas.results ?? []).map((r) => r.giatri);
      gasAvg = vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : gas;
    }

    let tempRate = tempRateQ !== undefined && Number.isFinite(Number(tempRateQ)) ? Number(tempRateQ) : NaN;
    if (!Number.isFinite(tempRate)) {
      const recentTemps = await c.env.DB.prepare(
        "SELECT giatri, thoigian FROM dulieuthuthap WHERE id_thietbi = 12 AND loaidulieu = 'NhietDo' ORDER BY id_dulieu DESC LIMIT 2"
      ).all<{ giatri: number; thoigian: string }>();
      const tRows = recentTemps.results ?? [];
      if (tRows.length >= 2) {
        const dtMs = Math.max(3000, Date.parse(tRows[0].thoigian.replace(" ", "T")) - Date.parse(tRows[1].thoigian.replace(" ", "T")));
        tempRate = ((tRows[0].giatri - tRows[1].giatri) * 60000) / dtMs;
      } else {
        tempRate = 0;
      }
    }

    const evalRes = evaluateSensorFusion({
      gas,
      gasAvg,
      temp,
      tempRate,
      flame,
      prevLevel: prev.level,
      prevConsecutiveHigh: prev.consecutive_high,
    });
    levelOut = evalRes.level;

    await saveSafetyState(c.env.DB, {
      level: evalRes.level,
      reason: evalRes.reason,
      gas,
      gasAvg,
      temp,
      tempRate,
      flame,
      consecutiveHigh: evalRes.consecutiveHigh,
      playbookActive: evalRes.level === "normal" ? 0 : prev.playbook_active,
      silenced: evalRes.level === "normal" ? 0 : prev.silenced,
      updatedBy: "esp32-bep",
    });

    if (evalRes.level === "critical" && prev.playbook_active === 0) {
      await executeEmergencyPlaybook(c.env.DB, "esp32-bep", evalRes.reason);
      playbookActive = true;
    } else if (evalRes.level === "critical") {
      await recordIncidentOnCritical(c.env.DB, {
        reason: evalRes.reason,
        gasAvg,
        temp,
        tempRate,
        flame,
        playbookExecuted: false,
      });
      playbookActive = prev.playbook_active === 1;
    } else {
      playbookActive = false;
    }
  }

  return c.text(`✅ Du lieu duoc ghi thanh cong!|LEVEL=${levelOut.toUpperCase()}${playbookActive ? "|PLAYBOOK=ACTIVE" : ""}`);
});

export { api };
