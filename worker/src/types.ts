export interface Env {
  DB: D1Database;
  SESSION_SECRET?: string;
  ALERT_WEBHOOK_URL?: string;
  DEVICE_INGEST_TOKEN?: string;
  LEGACY_INGEST_ENABLED?: string;
  ALLOW_LEGACY_KEYPAD_QUERY?: string;
  DEMO_MODE_ENABLED?: string;
  SEED_DEMO_ACCOUNTS?: string;
  BOOTSTRAP_ADMIN_PASSWORD?: string;
  MQTT_BROKER_WSS_URL?: string;
  MQTT_TOPIC_PREFIX?: string;
  MQTT_WS_USERNAME?: string;
  MQTT_WS_PASSWORD?: string;
  CRON_SECRET?: string;
}

export interface SessionUser {
  username: string;
  tennguoidung: string;
  loai_tk: number;
  is_demo?: boolean;
  exp: number;
}

export interface DeviceRow {
  id_thietbi: number;
  tenthietbi: string;
  trangthai: string;
  phong_id: number;
  type_id: number;
  tenphong?: string;
  tenloai?: string;
}

export interface SensorPoint {
  id_dulieu: number;
  id_thietbi: number;
  loaidulieu: string;
  giatri: number;
  thoigian: string;
  tenphong?: string;
}

export interface ActivityLogRow {
  lichsu_id: number;
  id_thietbi: number;
  username: string;
  hanhdong: string;
  thoigian: string;
  tenphong?: string;
  tenthietbi?: string;
}

export type SafetyLevel = "normal" | "warning" | "critical";

export interface SafetyStateRow {
  id: number;
  level: SafetyLevel;
  reason: string;
  gas: number;
  gas_avg: number;
  temp: number;
  temp_rate: number;
  flame: number;
  consecutive_high: number;
  playbook_active: number;
  silenced: number;
  updated_at: string;
  updated_by: string;
}

export type IncidentStatus = "active" | "silenced" | "resolved" | "false_alarm";

export interface IncidentRow {
  id: number;
  status: IncidentStatus;
  severity: "warning" | "critical";
  room_name: string;
  reason: string;
  peak_gas: number;
  peak_temp: number;
  peak_temp_rate: number;
  flame_detected: number;
  playbook_actions: string;
  started_at: string;
  acknowledged_at: string | null;
  resolved_at: string | null;
  response_seconds: number | null;
  acknowledged_by: string | null;
  resolved_by: string | null;
  note: string;
}

export interface SceneAction {
  id_thietbi: number;
  trangthai: string;
  topic: string;
  cmd: string;
  label: string;
}

export interface SceneRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  actions_json: string;
  last_triggered_at: string | null;
  last_triggered_by: string | null;
}

export interface ScheduleRow {
  id: number;
  name: string;
  scene_slug: string;
  scene_name?: string;
  time_hhmm: string;
  days_mask: string;
  enabled: number;
  last_run_date: string | null;
  created_by: string;
  created_at: string;
}

export type AppVariables = {
  user: SessionUser | null;
};
