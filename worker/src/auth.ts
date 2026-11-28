import type { Context, Next } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import type { AppVariables, Env, SessionUser } from "./types";

const SESSION_COOKIE = "smarthome_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const PBKDF2_ITERATIONS = 100_000;
const DEFAULT_FALLBACK_SECRET = "anubis-iot-dev-secret-change-in-prod";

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
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret || DEFAULT_FALLBACK_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function signSession(user: Omit<SessionUser, "exp">, secret: string): Promise<string> {
  const payload: SessionUser = {
    ...user,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(encodedPayload));
  return `${encodedPayload}.${toBase64Url(new Uint8Array(sig))}`;
}

export async function verifySession(token: string | undefined, secret: string): Promise<SessionUser | null> {
  if (!token) return null;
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

let seededDemoUsers = false;

export async function ensureDemoAccounts(db: D1Database): Promise<void> {
  if (seededDemoUsers) return;
  const existing = await db.prepare("SELECT COUNT(*) AS cnt FROM taikhoan").first<{ cnt: number }>();
  if ((existing?.cnt ?? 0) === 0) {
    const adminHash = await hashPassword("123456");
    const userHash = await hashPassword("123456");
    await db.batch([
      db
        .prepare("INSERT OR IGNORE INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
        .bind("admin", "Quản trị viên", adminHash, 1),
      db
        .prepare("INSERT OR IGNORE INTO taikhoan (username, tennguoidung, matkhau_hash, loai_tk) VALUES (?, ?, ?, ?)")
        .bind("user", "Thành viên", userHash, 0),
    ]);
  }
  seededDemoUsers = true;
}

export async function sessionMiddleware(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  next: Next
): Promise<Response | void> {
  const token = getCookie(c, SESSION_COOKIE);
  const user = await verifySession(token, c.env.SESSION_SECRET || DEFAULT_FALLBACK_SECRET);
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
  await next();
}
