import type { Env, SessionUser } from "./types";

export const DEFAULT_MQTT_BROKER_WSS_URL = "wss://broker.emqx.io:8084/mqtt";
export const DEFAULT_MQTT_TOPIC_PREFIX = "ANUBIS_IOT";

export interface MqttTopics {
  livingRoom: string;
  bedroom: string;
  kitchen: string;
  emergency: string;
}

export interface BrowserMqttConfig {
  wssUrl: string;
  prefix: string;
  topics: MqttTopics;
  readOnly: boolean;
  isPublicBroker: boolean;
  username?: string;
  password?: string;
}

/** Normalizes MQTT topic prefix to safe topic segment characters, falling back to DEFAULT_MQTT_TOPIC_PREFIX. */
export function normalizeTopicPrefix(raw?: string): string {
  const cleaned = (raw ?? "")
    .trim()
    .replace(/^\/+|\/+$/g, "")
    .replace(/[^A-Za-z0-9_/-]/g, "");
  return cleaned || DEFAULT_MQTT_TOPIC_PREFIX;
}

/** Builds all MQTT room/emergency topics under the configured prefix. */
export function getMqttTopics(rawPrefix?: string): MqttTopics {
  const prefix = normalizeTopicPrefix(rawPrefix);
  return {
    livingRoom: `${prefix}/PHONGKHACH`,
    bedroom: `${prefix}/PHONGNGU`,
    kitchen: `${prefix}/PHONGBEP`,
    emergency: `${prefix}/EMERGENCY`,
  };
}

/** Rewrites default ANUBIS_IOT/* topics (including DB-stored scene actions) to the configured prefix. */
export function rewriteTopicPrefix(topic: string, rawPrefix?: string): string {
  const prefix = normalizeTopicPrefix(rawPrefix);
  if (topic.startsWith(`${DEFAULT_MQTT_TOPIC_PREFIX}/`)) {
    return `${prefix}/${topic.slice(DEFAULT_MQTT_TOPIC_PREFIX.length + 1)}`;
  }
  return topic;
}

/** Resolves the WebSocket URL and origin for CSP connect-src (only allows ws: or wss: schemes). */
export function resolveMqttWssUrl(rawUrl?: string): string {
  const candidate = (rawUrl ?? "").trim() || DEFAULT_MQTT_BROKER_WSS_URL;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "wss:" || parsed.protocol === "ws:") {
      return parsed.toString();
    }
  } catch {
    // Fall back to default public WSS broker on invalid config
  }
  return DEFAULT_MQTT_BROKER_WSS_URL;
}

export function getMqttWssOrigin(rawUrl?: string): string | null {
  try {
    const parsed = new URL(resolveMqttWssUrl(rawUrl));
    if (parsed.protocol === "wss:" || parsed.protocol === "ws:") {
      return parsed.origin;
    }
  } catch {
    return null;
  }
  return null;
}

/** Builds safe browser MQTT config; never exposes broker credentials to Demo sessions. */
export function buildBrowserMqttConfig(env: Partial<Env>, user: SessionUser | null): BrowserMqttConfig {
  const wssUrl = resolveMqttWssUrl(env.MQTT_BROKER_WSS_URL);
  const prefix = normalizeTopicPrefix(env.MQTT_TOPIC_PREFIX);
  const isDemo = Boolean(user?.is_demo);
  const username = !isDemo ? (env.MQTT_WS_USERNAME ?? "").trim() : "";
  const password = !isDemo && username ? (env.MQTT_WS_PASSWORD ?? "") : "";

  let isPublicBroker = false;
  try {
    isPublicBroker = new URL(wssUrl).hostname.toLowerCase() === "broker.emqx.io";
  } catch {
    isPublicBroker = true;
  }

  return {
    wssUrl,
    prefix,
    topics: getMqttTopics(prefix),
    readOnly: isDemo,
    isPublicBroker,
    ...(username ? { username, password } : {}),
  };
}
