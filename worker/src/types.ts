export interface Env {
  DB: D1Database;
  SESSION_SECRET?: string;
  ALERT_WEBHOOK_URL?: string;
}

export interface SessionUser {
  username: string;
  tennguoidung: string;
  loai_tk: number;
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

export type AppVariables = {
  user: SessionUser | null;
};
