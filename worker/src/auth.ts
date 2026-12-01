import type { Context, Next } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { AppVariables, Env, SessionUser } from "./types";

const SESSION_COOKIE = "smarthome_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100_000;
const MIN_SECRET_LENGTH = 16;

let ephemeralLocalDevSecret: string | null = null;
let warnedMissingSecret = false;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

/** Constant-time string equality using SHA-256 digests so neither content nor length leaks via timing. */
export async function timingSafeStringEqual(a: string, b: string): Promise<boolean> {
  const [digestA, digestB] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(a)),
    crypto.subtle.digest("SHA-256", encoder.encode(b)),
  ]);
  return timingSafeEqual(new Uint8Array(digestA), new Uint8Array(digestB));
}

export function isLocalDevUrl(requestUrl?: string): boolean {
  if (!requestUrl) return false;
  try {
    const hostname = new URL(requestUrl).hostname.toLowerCase();
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

export function resolveSessionSecret(env: Partial<Env>, requestUrl?: string): string | null {
  const configured = (env.SESSION_SECRET ?? "").trim();
  if (configured.length >= MIN_SECRET_LENGTH) {
    return configured;
  }
  if (isLocalDevUrl(requestUrl)) {
    if (!ephemeralLocalDevSecret) {
      ephemeralLocalDevSecret = toBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    }
    if (!warnedMissingSecret) {
      warnedMissingSecret = true;
      console.warn("[auth] SESSION_SECRET is not set; using ephemeral in-memory secret for local dev only.");
    }
    return ephemeralLocalDevSecret;
  }
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256
  );
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toBase64Url(salt)}$${toBase64Url(new Uint8Array(derived))}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2") return false;
  const iterations = Number(parts[1]);
  if (!Number.isFinite(iterations) || iterations <= 0) return false;
  const salt = fromBase64Url(parts[2]);
  const expected = fromBase64Url(parts[3]);
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    expected.length * 8
  );
  return timingSafeEqual(new Uint8Array(derived), expected);
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  if (!secret || secret.trim().length < MIN_SECRET_LENGTH) {
    throw new Error("SESSION_SECRET is missing or too short.");
  }
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret.trim()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSession(user: Omit<SessionUser, "exp">, secret: string): Promise<string> {
  if (!secret || secret.trim().length < MIN_SECRET_LENGTH) {
    throw new Error("SESSION_SECRET is not configured");
  }
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(encodedPayload));
  return `${encodedPayload}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySession(token: string | undefined, secret: string | null | undefined): Promise<SessionUser | null> {
  if (!token || !secret || secret.trim().length < MIN_SECRET_LENGTH) return null;
  const dot = token.indexOf(".");
  if (dot <= 0) return null;
  const encodedPayload = token.slice(0, dot);
  const encodedSig = token.slice(dot + 1);
  try {
    const key = await getHmacKey(secret);
    const sigBytes = fromBase64Url(encodedSig);
    const ok = await crypto.subtle.verify("HMAC", key, sigBytes, encoder.encode(encodedPayload));
    if (!ok) return null;
    const payload = JSON.parse(decoder.decode(fromBase64Url(encodedPayload))) as SessionUser;
    if (!payload.username || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(c: Context, token: string): void {
  const isHttps = new URL(c.req.url).protocol === "https:";
  setCookie(c, SESSION_COOKIE, token, {
    path: "/",
    httpOnly: true,
    sameSite: "Lax",
    secure: isHttps,
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Context): void {
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
}

export async function ensureDemoAccounts(
  db: D1Database,
  env?: Partial<Env>,
  requestUrl?: string
): Promise<void> {
  if (env?.SEED_DEMO_ACCOUNTS !== "true") return;

  const existing = await db.prepare("SELECT COUNT(*) AS cnt FROM taikhoan").first<{ cnt: number }>();
  if ((existing?.cnt ?? 0) > 0) return;

  const bootstrapAdminPass = (env.BOOTSTRAP_ADMIN_PASSWORD ?? "").trim();
  if (bootstrapAdminPass.length >= 12) {
    const adminHash = await hashPassword(bootstrapAdminPass);
    await db
      .prepare("INSERT OR IGNORE INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
      .bind("admin", "Quản trị viên", adminHash, 1)
      .run();
    return;
  }

  // Only allow local-dev convenience seeding on localhost when explicitly opted in
  if (!isLocalDevUrl(requestUrl)) return;

  const adminHash = await hashPassword("local-dev-admin");
  const userHash = await hashPassword("local-dev-user");
  await db.batch([
    db
      .prepare("INSERT OR IGNORE INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
      .bind("admin", "Quản trị viên (Local Dev)", adminHash, 1),
    db
      .prepare("INSERT OR IGNORE INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
      .bind("user", "Thành viên (Local Dev)", userHash, 0),
  ]);
}

export async function sessionMiddleware(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  const token = getCookie(c, SESSION_COOKIE);
  const secret = resolveSessionSecret(c.env, c.req.url);
  const user = secret ? await verifySession(token, secret) : null;
  c.set("user", user);
  await next();
}

export async function requireApiAuth(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  if (!c.get("user")) {
    return c.json({ ok: false, error: "Vui lòng đăng nhập để thực hiện thao tác này." }, 401);
  }
  await next();
}

export async function requireNonDemo(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  const user = c.get("user");
  if (!user) {
    return c.json({ ok: false, error: "Vui lòng đăng nhập để thực hiện thao tác này." }, 401);
  }
  if (user.is_demo) {
    return c.json({ ok: false, error: "Chế độ Demo chỉ cho phép xem (Read-Only), không thể thay đổi dữ liệu." }, 403);
  }
  await next();
}

export async function requireApiAdmin(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  const user = c.get("user");
  if (!user) {
    return c.json({ ok: false, error: "Vui lòng đăng nhập." }, 401);
  }
  if (user.loai_tk !== 1) {
    return c.json({ ok: false, error: "Bạn không có quyền quản trị." }, 403);
  }
  if (user.is_demo && c.req.method !== "GET" && c.req.method !== "HEAD") {
    return c.json({ ok: false, error: "Chế độ Demo chỉ cho phép xem dữ liệu quản trị, không thể thêm/sửa/xóa." }, 403);
  }
  await next();
}

export async function requireRealAdmin(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  const user = c.get("user");
  if (!user) {
    return c.json({ ok: false, error: "Vui lòng đăng nhập." }, 401);
  }
  if (user.loai_tk !== 1) {
    return c.json({ ok: false, error: "Bạn không có quyền quản trị." }, 403);
  }
  if (user.is_demo) {
    return c.json({ ok: false, error: "Tài khoản Demo không được truy cập mục này." }, 403);
  }
  await next();
}
