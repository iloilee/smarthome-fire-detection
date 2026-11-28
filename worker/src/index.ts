import { Hono } from "hono";
import type { ActivityLogRow, AppVariables, DeviceRow, Env, SensorPoint } from "./types";
import { ensureDemoAccounts, sessionMiddleware } from "./auth";
import { api } from "./routes/api";
import { getSafetyState } from "./safety";
import { FAVICON_SVG } from "./ui/layout";
import { renderAdminPage, renderLoginPage, renderOverviewPage, renderRoomPage, type RoomOverviewData } from "./ui/pages";

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

app.use("*", async (c, next) => {
  await next();
  c.header("X-Content-Type-Options", "nosniff");
  c.header("X-Frame-Options", "SAMEORIGIN");
  c.header("Referrer-Policy", "strict-origin-when-cross-origin");
});

app.use("*", sessionMiddleware);

app.onError((err, c) => {
  console.error("Unhandled worker error:", err);
  if (c.req.path.startsWith("/api/")) {
    return c.json({ ok: false, error: "Lỗi máy chủ nội bộ." }, 500);
  }
  return c.text("Internal Server Error", 500);
});

app.route("/", api);

app.get("/health", (c) => c.json({ ok: true, service: "smarthome-iot" }));

app.get("/favicon.svg", (c) =>
  c.body(FAVICON_SVG, 200, {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=86400",
  })
);

app.get("/favicon.ico", (c) =>
  c.body(FAVICON_SVG, 200, {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": "public, max-age=86400",
  })
);

app.get("/login", async (c) => {
  await ensureDemoAccounts(c.env.DB);
  if (c.get("user")) return c.redirect("/");
  return c.html(renderLoginPage());
});

app.get("/", async (c) => {
  const user = c.get("user");
  if (!user) return c.redirect("/login");

  const roomsRes = await c.env.DB.prepare("SELECT id_phong, tenphong, slug FROM phong ORDER BY id_phong ASC").all<{
    id_phong: number;
    tenphong: string;
    slug: string;
  }>();

  const rooms: RoomOverviewData[] = await Promise.all(
    (roomsRes.results ?? []).map(async (r) => {
      const devicesRes = await c.env.DB.prepare(
        `SELECT t.id_thietbi, t.tenthietbi, t.trangthai, t.phong_id, t.type_id
         FROM thietbi t WHERE t.phong_id = ? ORDER BY t.id_thietbi ASC`
      )
        .bind(r.id_phong)
        .all<DeviceRow>();

      const sensors: Record<string, number | null> = { NhietDo: null, DoAm: null, Gas: null };
      for (const kind of ["NhietDo", "DoAm", "Gas"]) {
        const latest = await c.env.DB.prepare(
          `SELECT d.giatri FROM dulieuthuthap d
           JOIN thietbi t ON d.id_thietbi = t.id_thietbi
           WHERE t.phong_id = ? AND d.loaidulieu = ?
           ORDER BY d.thoigian DESC, d.id_dulieu DESC LIMIT 1`
        )
          .bind(r.id_phong, kind)
          .first<{ giatri: number }>();
        if (latest) sensors[kind] = latest.giatri;
      }
      return { ...r, devices: devicesRes.results ?? [], sensors };
    })
  );

  const [logsRes, safetyState] = await Promise.all([
    c.env.DB.prepare(
      `SELECT l.lichsu_id, l.id_thietbi, l.username, l.hanhdong, l.thoigian, p.tenphong, t.tenthietbi
       FROM lichsuhoatdong l
       JOIN thietbi t ON l.id_thietbi = t.id_thietbi
       JOIN phong p ON t.phong_id = p.id_phong
       ORDER BY l.thoigian DESC, l.lichsu_id DESC
       LIMIT 8`
    ).all<ActivityLogRow>(),
    getSafetyState(c.env.DB),
  ]);

  return c.html(renderOverviewPage(user, rooms, logsRes.results ?? [], safetyState));
});

app.get("/rooms/:slug", async (c) => {
  const user = c.get("user");
  if (!user) return c.redirect("/login");

  const slug = c.req.param("slug");
  const room = await c.env.DB.prepare("SELECT id_phong, tenphong, slug FROM phong WHERE slug = ? LIMIT 1")
    .bind(slug)
    .first<{ id_phong: number; tenphong: string; slug: string }>();

  if (!room) return c.redirect("/");

  const [devicesRes, safetyState] = await Promise.all([
    c.env.DB.prepare(
      "SELECT id_thietbi, tenthietbi, trangthai, phong_id, type_id FROM thietbi WHERE phong_id = ? ORDER BY id_thietbi ASC"
    )
      .bind(room.id_phong)
      .all<DeviceRow>(),
    getSafetyState(c.env.DB),
  ]);

  const sensors: Record<string, number | null> = { NhietDo: null, DoAm: null, Gas: null };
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
      .bind(room.id_phong, kind)
      .all<SensorPoint>();
    const list = (pts.results ?? []).reverse();
    history[kind] = list;
    if (list.length > 0) sensors[kind] = list[list.length - 1].giatri;
  }

  return c.html(
    renderRoomPage({
      user,
      room,
      devices: devicesRes.results ?? [],
      sensors,
      history,
      safetyState,
    })
  );
});

app.get("/admin", async (c) => {
  const user = c.get("user");
  if (!user) return c.redirect("/login");
  if (user.loai_tk !== 1) return c.redirect("/");
  const safetyState = await getSafetyState(c.env.DB);
  return c.html(renderAdminPage(user, safetyState));
});

export default app;
