import { Hono } from "hono";
import type { ActivityLogRow, AppVariables, DeviceRow, Env, SensorPoint } from "../types";
import {
  clearSessionCookie,
  ensureDemoAccounts,
  hashPassword,
  requireApiAdmin,
  requireApiAuth,
  setSessionCookie,
  signSession,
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
  await ensureDemoAccounts(c.env.DB);
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => ({} as { username?: string; password?: string }));
  const username = (body.username ?? "").trim();
  const password = body.password ?? "";
  if (!username || !password) {
    return c.json({ ok: false, error: "Vui lòng nhập tên đăng nhập và mật khẩu." }, 400);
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
    { username: row.username, tennguoidung: row.tennguoidung, loai_tk: row.loai_tk },
    c.env.SESSION_SECRET ?? ""
  );
  setSessionCookie(c, token);
  return c.json({
    ok: true,
    user: { username: row.username, tennguoidung: row.tennguoidung, loai_tk: row.loai_tk },
  });
});

api.post("/api/auth/demo", async (c) => {
  await ensureDemoAccounts(c.env.DB);
  const body = await c.req.json<{ role?: string }>().catch(() => ({} as { role?: string }));
  const targetUsername = body.role === "user" ? "user" : "admin";

  const row = await c.env.DB.prepare(
    "SELECT username, tennguoidung, loai_tk FROM taikhoan WHERE username = ? LIMIT 1"
  )
    .bind(targetUsername)
    .first<{ username: string; tennguoidung: string; loai_tk: number }>();

  if (!row) {
    return c.json({ ok: false, error: "Không tìm thấy tài khoản demo." }, 500);
  }

  const token = await signSession(
    { username: row.username, tennguoidung: row.tennguoidung, loai_tk: row.loai_tk },
    c.env.SESSION_SECRET ?? ""
  );
  setSessionCookie(c, token);
  return c.json({ ok: true, user: row });
});

api.post("/api/auth/register", async (c) => {
  await ensureDemoAccounts(c.env.DB);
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

api.post("/api/devices/:id/status", requireApiAuth, async (c) => {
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

api.post("/api/door/verify", requireApiAuth, async (c) => {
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
  if (row && password === row.keypad) {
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

api.post("/api/alerts/gas", requireApiAuth, async (c) => {
  const body = await c.req.json<{ gas?: number }>().catch(() => ({} as { gas?: number }));
  const gas = Number(body.gas ?? 0);
  if (!Number.isFinite(gas) || gas <= 600) {
    return c.json({ ok: true, alerted: false });
  }

  const user = c.get("user")!;
  const recent = await c.env.DB.prepare(
    `SELECT lichsu_id FROM lichsuhoatdong
     WHERE id_thietbi = 5 AND hanhdong LIKE 'Cảnh báo rò rỉ gas%'
       AND thoigian >= datetime('now', '+7 hours', '-60 seconds')
     LIMIT 1`
  ).first();

  if (!recent) {
    await c.env.DB.prepare(
      `INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES (5, ?, ?, ${vnNowSql()})`
    )
      .bind(user.username, `Cảnh báo rò rỉ gas (${Math.round(gas)} ppm)`)
      .run();
  }

  return c.json({ ok: true, alerted: !recent, gas });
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

api.get("/api/admin/users", requireApiAdmin, async (c) => {
  await ensureDemoAccounts(c.env.DB);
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
api.get("/GetPhongKhach.php", async (c) => {
  const temp = c.req.query("temp");
  const humi = c.req.query("humi");
  const pass = c.req.query("pass");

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
    const found = await c.env.DB.prepare("SELECT id_key FROM keypass WHERE keypad = ? LIMIT 1").bind(pass).first();
    out += found ? "OK" : "INVALID";
  }
  return c.text(out);
});

api.get("/GetPhongNgu.php", async (c) => {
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

api.get("/GetPhongBep.php", async (c) => {
  const temp = c.req.query("temp");
  const humi = c.req.query("humi");
  const gas = c.req.query("gas");
  const stmts: D1PreparedStatement[] = [];
  if (temp !== undefined && Number.isFinite(Number(temp))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (12, 'NhietDo', ?, ${vnNowSql()})`).bind(Number(temp))
    );
  }
  if (humi !== undefined && Number.isFinite(Number(humi))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (12, 'DoAm', ?, ${vnNowSql()})`).bind(Number(humi))
    );
  }
  if (gas !== undefined && Number.isFinite(Number(gas))) {
    stmts.push(
      c.env.DB.prepare(`INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES (5, 'Gas', ?, ${vnNowSql()})`).bind(Number(gas))
    );
  }
  if (stmts.length > 0) await c.env.DB.batch(stmts);
  return c.text("✅ Du lieu duoc ghi thanh cong!");
});

export { api };
