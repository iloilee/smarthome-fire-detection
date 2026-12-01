import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index";
import { ensureDemoAccounts, resolveSessionSecret } from "../src/auth";
import type { Env } from "../src/types";

interface MockDbOptions {
  accountCount?: number;
  incidents?: unknown[];
  keypad?: string;
  failedKeypadAttempts?: number;
}

function createMockDb(opts: MockDbOptions = {}): { db: D1Database; queries: string[] } {
  const queries: string[] = [];
  const makePrepared = (sql: string) => {
    queries.push(sql);
    const stmt = {
      bind(..._args: unknown[]) {
        return stmt;
      },
      async first<T = Record<string, unknown>>() {
        if (sql.includes("COUNT(*) AS cnt FROM taikhoan")) {
          return { cnt: opts.accountCount ?? 0 } as T;
        }
        if (sql.includes("FROM safety_state")) {
          return {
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
            updated_at: "2026-12-01 12:00:00",
            updated_by: "system",
          } as T;
        }
        if (sql.includes("COUNT(*) AS cnt FROM lichsuhoatdong")) {
          return { cnt: opts.failedKeypadAttempts ?? 0 } as T;
        }
        if (sql.includes("SELECT keypad FROM keypass")) {
          return { keypad: opts.keypad ?? "9988" } as T;
        }
        if (sql.includes("COUNT(*) AS total")) {
          return { total: 0 } as T;
        }
        return null;
      },
      async all<T = Record<string, unknown>>() {
        if (sql.includes("FROM incidents")) {
          return { results: (opts.incidents ?? []) as T[], success: true, meta: {} };
        }
        if (sql.includes("FROM phong")) {
          return {
            results: [{ id_phong: 1, tenphong: "Phòng Khách", slug: "living-room" }] as T[],
            success: true,
            meta: {},
          };
        }
        return { results: [] as T[], success: true, meta: {} };
      },
      async run() {
        return { success: true, meta: { changes: 1, last_row_id: 1 } };
      },
    };
    return stmt;
  };

  const db = {
    prepare(sql: string) {
      return makePrepared(sql) as unknown as D1PreparedStatement;
    },
    async batch(stmts: D1PreparedStatement[]) {
      return Promise.all(stmts.map((s) => s.run()));
    },
  };

  return { db: db as unknown as D1Database, queries };
}

const TEST_SECRET = "test-session-secret-0123456789-abcdef";
const TEST_INGEST_TOKEN = "test-device-ingest-token-xyz";

const dummyCtx = {
  waitUntil(_p: Promise<unknown>) {},
  passThroughOnException() {},
} as unknown as ExecutionContext;

test("1. SESSION_SECRET fails closed on production URLs and only falls back ephemerally on localhost", async () => {
  assert.equal(resolveSessionSecret({}, "https://iot.anubis.id.vn/api/auth/login"), null);
  assert.equal(resolveSessionSecret({ SESSION_SECRET: "short" }, "https://iot.anubis.id.vn/"), null);
  assert.equal(resolveSessionSecret({ SESSION_SECRET: TEST_SECRET }, "https://iot.anubis.id.vn/"), TEST_SECRET);

  const devSecret = resolveSessionSecret({}, "http://localhost:8787/");
  assert.ok(devSecret && devSecret.length >= 16);

  const { db } = createMockDb();
  const prodRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    }),
    { DB: db } as Env,
    dummyCtx
  );
  assert.equal(prodRes.status, 503);
});

test("2. Legacy ESP32 ingest endpoints require DEVICE_INGEST_TOKEN and protect ?pass=", async () => {
  const { db } = createMockDb();
  const envBase: Env = { DB: db, SESSION_SECRET: TEST_SECRET, DEVICE_INGEST_TOKEN: TEST_INGEST_TOKEN };

  const missingConfigRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongBep.php?gas=250"),
    { DB: db, SESSION_SECRET: TEST_SECRET } as Env,
    dummyCtx
  );
  assert.equal(missingConfigRes.status, 503);

  const unauthRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongNgu.php?temp=28&humi=65"),
    envBase,
    dummyCtx
  );
  assert.equal(unauthRes.status, 401);

  const badTokenRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongKhach.php?temp=28", {
      headers: { "X-Device-Token": "wrong-token" },
    }),
    envBase,
    dummyCtx
  );
  assert.equal(badTokenRes.status, 401);

  const disabledRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongKhach.php?temp=28", {
      headers: { "X-Device-Token": TEST_INGEST_TOKEN },
    }),
    { ...envBase, LEGACY_INGEST_ENABLED: "false" },
    dummyCtx
  );
  assert.equal(disabledRes.status, 403);

  const validRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongNgu.php?temp=27.5&humi=64", {
      headers: { "X-Device-Token": TEST_INGEST_TOKEN },
    }),
    envBase,
    dummyCtx
  );
  assert.equal(validRes.status, 200);

  const passBlockedRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/GetPhongKhach.php?temp=28&pass=1234", {
      headers: { "X-Device-Token": TEST_INGEST_TOKEN },
    }),
    envBase,
    dummyCtx
  );
  assert.equal(passBlockedRes.status, 403);
});

test("3. Demo mode is Read-Only and does not seed weak admin accounts in production", async () => {
  const { db, queries } = createMockDb({ accountCount: 0 });
  await ensureDemoAccounts(db, { DB: db }, "https://iot.anubis.id.vn/login");
  assert.equal(
    queries.some((q) => q.includes("INSERT OR IGNORE INTO taikhoan")),
    false,
    "Should never seed taikhoan in production when SEED_DEMO_ACCOUNTS is not enabled"
  );

  const env: Env = {
    DB: db,
    SESSION_SECRET: TEST_SECRET,
    MQTT_TOPIC_PREFIX: "PRIVATE_HOME",
    MQTT_WS_USERNAME: "mqtt-prod-user",
    MQTT_WS_PASSWORD: "mqtt-prod-password",
  };

  const demoLoginRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/api/auth/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    }),
    env,
    dummyCtx
  );
  assert.equal(demoLoginRes.status, 200);
  const demoBody = (await demoLoginRes.json()) as { ok: boolean; user: { is_demo?: boolean; loai_tk: number } };
  assert.equal(demoBody.user.is_demo, true);
  assert.equal(demoBody.user.loai_tk, 1);

  const setCookie = demoLoginRes.headers.get("set-cookie") ?? "";
  const cookiePair = setCookie.split(";")[0];

  // Allowed GET read routes
  const readOverview = await worker.fetch(
    new Request("https://iot.anubis.id.vn/api/overview", { headers: { Cookie: cookiePair } }),
    env,
    dummyCtx
  );
  assert.equal(readOverview.status, 200);

  const readIncidents = await worker.fetch(
    new Request("https://iot.anubis.id.vn/api/admin/incidents", { headers: { Cookie: cookiePair } }),
    env,
    dummyCtx
  );
  assert.equal(readIncidents.status, 200);

  // Blocked real admin user list & all write routes
  const blockedUsers = await worker.fetch(
    new Request("https://iot.anubis.id.vn/api/admin/users", { headers: { Cookie: cookiePair } }),
    env,
    dummyCtx
  );
  assert.equal(blockedUsers.status, 403);

  const blockedWrites: Array<[string, string, unknown?]> = [
    ["POST", "/api/admin/devices", { tenthietbi: "Test", phong_id: 1, type_id: 1 }],
    ["DELETE", "/api/admin/devices/18"],
    ["PATCH", "/api/admin/incidents/1", { status: "resolved" }],
    ["DELETE", "/api/admin/incidents/1"],
    ["PUT", "/api/admin/sensors/1", { giatri: 10 }],
    ["DELETE", "/api/admin/sensors/1"],
    ["DELETE", "/api/admin/logs/1"],
    ["POST", "/api/admin/users", { username: "hacker", tennguoidung: "H", password: "password123" }],
    ["DELETE", "/api/admin/users/someone"],
    ["POST", "/api/devices/6/status", { trangthai: "Tắt" }],
    ["POST", "/api/emergency/evacuate", {}],
  ];

  for (const [method, path, body] of blockedWrites) {
    const res = await worker.fetch(
      new Request(`https://iot.anubis.id.vn${path}`, {
        method,
        headers: {
          Cookie: cookiePair,
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      }),
      env,
      dummyCtx
    );
    assert.equal(res.status, 403, `${method} ${path} should return 403 for demo sessions`);
  }

  // Verify dashboard HTML does not leak MQTT_WS_PASSWORD to demo sessions and uses configured prefix
  const pageRes = await worker.fetch(
    new Request("https://iot.anubis.id.vn/", { headers: { Cookie: cookiePair } }),
    env,
    dummyCtx
  );
  assert.equal(pageRes.status, 200);
  const html = await pageRes.text();
  assert.equal(html.includes("mqtt-prod-password"), false);
  assert.equal(html.includes("PRIVATE_HOME/PHONGKHACH"), true);
});

test("4. Security Headers (HSTS & CSP) are present and allow dynamic MQTT WSS broker", async () => {
  const { db } = createMockDb();
  const res = await worker.fetch(
    new Request("https://iot.anubis.id.vn/health"),
    {
      DB: db,
      SESSION_SECRET: TEST_SECRET,
      MQTT_BROKER_WSS_URL: "wss://mqtt.anubis.id.vn:8084/mqtt",
    } as Env,
    dummyCtx
  );
  assert.equal(res.status, 200);
  const hsts = res.headers.get("strict-transport-security") ?? "";
  const csp = res.headers.get("content-security-policy") ?? "";
  assert.match(hsts, /max-age=31536000/);
  assert.equal(csp.includes("'unsafe-eval'"), false);
  assert.equal(csp.includes("wss://mqtt.anubis.id.vn:8084"), true);
  assert.equal(csp.includes("https://cdn.jsdelivr.net"), true);
  assert.equal(csp.includes("https://cdnjs.cloudflare.com"), true);
});
