import { Hono } from "hono";
import type { ActivityLogRow, AppVariables, DeviceRow, Env, SensorPoint } from "./types";
import { ensureDemoAccounts, sessionMiddleware } from "./auth";
import { buildBrowserMqttConfig, getMqttWssOrigin } from "./mqtt-config";
import { listScenes, listSchedules, runDueSchedules } from "./automation";
import { listIncidents, renderIncidentReportHtml } from "./incidents";
import { api } from "./routes/api";
import { getSafetyState } from "./safety";
import { FAVICON_SVG } from "./ui/layout";
import { renderAdminPage, renderLoginPage, renderOverviewPage, renderRoomPage, type RoomOverviewData } from "./ui/pages";

const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

function buildCspHeader(mqttBrokerWssUrl?: string): string {
  const mqttOrigin = getMqttWssOrigin(mqttBrokerWssUrl);
  const connectSources = mqttOrigin ? `'self' ${mqttOrigin}` : "'self'";
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net https://unpkg.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://unpkg.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https://*.tile.openstreetmap.org https://unpkg.com",
    `connect-src ${connectSources}`,
    "worker-src 'self'",
    "manifest-src 'self'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

app.use("*", async (c, next) => {
  await next();
  c.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  c.header("Content-Security-Policy", buildCspHeader(c.env.MQTT_BROKER_WSS_URL));
  c.header("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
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

function cronSecretEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

app.get("/health", (c) => c.json({ ok: true, service: "smarthome-iot" }));

app.post("/api/cron/tick", async (c) => {
  const auth = c.req.header("Authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!c.env.CRON_SECRET || !token || !cronSecretEqual(token, c.env.CRON_SECRET)) {
    return c.json({ ok: false, error: "Unauthorized" }, 401);
  }
  const result = await runDueSchedules(c.env.DB);
  return c.json({ ok: true, result });
});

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

const MANIFEST_JSON = JSON.stringify(
  {
    name: "Anubis SmartHome & Fire Detection",
    short_name: "Anubis IoT",
    description: "Giám sát cháy nổ Sensor Fusion, điều khiển thiết bị thông minh 3 phòng & sơ tán liên phòng.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#071316",
    theme_color: "#14b8a6",
    lang: "vi",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
  },
  null,
  2
);

const SW_JS = `const CACHE_NAME = 'anubis-iot-pwa-v3';
const APP_SHELL = ['/login', '/favicon.svg', '/manifest.webmanifest'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/GetPhong')) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res.ok && (event.request.mode === 'navigate' || url.pathname === '/favicon.svg' || url.pathname === '/manifest.webmanifest')) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone)).catch(() => undefined);
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(event.request);
        if (cached) return cached;
        if (event.request.mode === 'navigate') {
          return new Response(
            '<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · Anubis IoT</title></head><body style="background:#071316;color:#ecfeff;font-family:system-ui;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center;"><div><h2 style="margin-bottom:8px;">Mất kết nối mạng</h2><p style="color:#8bb3ba;margin-bottom:16px;">Cảm biến ESP32 vẫn hoạt động ở chế độ Offline-safe cục bộ. Bấm thử lại khi có mạng.</p><button onclick="location.reload()" style="padding:10px 18px;border-radius:10px;border:none;background:#14b8a6;color:#042f2e;font-weight:700;cursor:pointer;">Tải lại trang</button></div></body></html>',
            { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
          );
        }
        return new Response('Offline', { status: 503 });
      })
  );
});
`;

app.get("/manifest.webmanifest", (c) =>
  c.body(MANIFEST_JSON, 200, {
    "Content-Type": "application/manifest+json; charset=utf-8",
    "Cache-Control": "public, max-age=3600",
  })
);

app.get("/sw.js", (c) =>
  c.body(SW_JS, 200, {
    "Content-Type": "application/javascript; charset=utf-8",
    "Cache-Control": "no-cache",
    "Service-Worker-Allowed": "/",
  })
);

app.get("/login", async (c) => {
  await ensureDemoAccounts(c.env.DB, c.env, c.req.url);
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

  const [logsRes, safetyState, scenes, schedules] = await Promise.all([
    c.env.DB.prepare(
      `SELECT l.lichsu_id, l.id_thietbi, l.username, l.hanhdong, l.thoigian, p.tenphong, t.tenthietbi
       FROM lichsuhoatdong l
       JOIN thietbi t ON l.id_thietbi = t.id_thietbi
       JOIN phong p ON t.phong_id = p.id_phong
       ORDER BY l.thoigian DESC, l.lichsu_id DESC
       LIMIT 8`
    ).all<ActivityLogRow>(),
    getSafetyState(c.env.DB),
    listScenes(c.env.DB),
    listSchedules(c.env.DB),
  ]);

  const mqttConfig = buildBrowserMqttConfig(c.env, user);
  return c.html(renderOverviewPage(user, rooms, logsRes.results ?? [], safetyState, scenes, schedules, mqttConfig));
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

  const mqttConfig = buildBrowserMqttConfig(c.env, user);
  return c.html(
    renderRoomPage({
      user,
      room,
      devices: devicesRes.results ?? [],
      sensors,
      history,
      safetyState,
      mqttConfig,
    })
  );
});

app.get("/admin", async (c) => {
  const user = c.get("user");
  if (!user) return c.redirect("/login");
  if (user.loai_tk !== 1) return c.redirect("/");
  const safetyState = await getSafetyState(c.env.DB);
  const mqttConfig = buildBrowserMqttConfig(c.env, user);
  return c.html(renderAdminPage(user, safetyState, mqttConfig));
});

app.get("/admin/incidents/report", async (c) => {
  const user = c.get("user");
  if (!user) return c.redirect("/login");
  if (user.loai_tk !== 1) return c.redirect("/");
  const status = c.req.query("status") || "all";
  const { incidents, summary } = await listIncidents(c.env.DB, status);
  return c.html(renderIncidentReportHtml(incidents, summary, user.tennguoidung || user.username, status));
});

export default {
  fetch: app.fetch,
  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(runDueSchedules(env.DB));
  },
};
