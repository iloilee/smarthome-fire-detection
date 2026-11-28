CREATE TABLE IF NOT EXISTS taikhoan (
  username TEXT PRIMARY KEY,
  tennguoidung TEXT NOT NULL,
  matkhau_hash TEXT NOT NULL,
  loai_tk INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours'))
);

CREATE TABLE IF NOT EXISTS phong (
  id_phong INTEGER PRIMARY KEY,
  tenphong TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS loaithietbi (
  type_id INTEGER PRIMARY KEY,
  tenloai TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS thietbi (
  id_thietbi INTEGER PRIMARY KEY AUTOINCREMENT,
  tenthietbi TEXT NOT NULL,
  trangthai TEXT NOT NULL DEFAULT 'Tắt',
  phong_id INTEGER NOT NULL,
  type_id INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dulieuthuthap (
  id_dulieu INTEGER PRIMARY KEY AUTOINCREMENT,
  id_thietbi INTEGER NOT NULL,
  loaidulieu TEXT NOT NULL,
  giatri REAL NOT NULL,
  thoigian TEXT NOT NULL DEFAULT (datetime('now', '+7 hours'))
);

CREATE INDEX IF NOT EXISTS idx_dulieu_thietbi_loai_time
  ON dulieuthuthap (id_thietbi, loaidulieu, thoigian DESC);

CREATE TABLE IF NOT EXISTS lichsuhoatdong (
  lichsu_id INTEGER PRIMARY KEY AUTOINCREMENT,
  id_thietbi INTEGER NOT NULL,
  username TEXT NOT NULL,
  hanhdong TEXT NOT NULL,
  thoigian TEXT NOT NULL DEFAULT (datetime('now', '+7 hours'))
);

CREATE INDEX IF NOT EXISTS idx_lichsu_thietbi_time
  ON lichsuhoatdong (id_thietbi, thoigian DESC);

CREATE TABLE IF NOT EXISTS keypass (
  id_key INTEGER PRIMARY KEY AUTOINCREMENT,
  id_thietbi INTEGER NOT NULL,
  keypad TEXT NOT NULL
);

INSERT OR REPLACE INTO phong (id_phong, tenphong, slug) VALUES
  (1, 'Phòng Khách', 'living-room'),
  (2, 'Phòng Ngủ', 'bedroom'),
  (3, 'Phòng Bếp', 'kitchen');

INSERT OR REPLACE INTO loaithietbi (type_id, tenloai) VALUES
  (1, 'Cảm biến DHT22'),
  (2, 'Cảm biến Khí Gas'),
  (3, 'Máy lạnh'),
  (4, 'Đèn'),
  (5, 'Quạt'),
  (6, 'Khóa Keypad'),
  (7, 'Rèm cửa');

INSERT OR REPLACE INTO thietbi (id_thietbi, tenthietbi, trangthai, phong_id, type_id) VALUES
  (1, 'Cảm biến DHT22 Phòng Khách', 'Hoạt Động', 1, 1),
  (3, 'Máy lạnh Phòng Khách', 'Tắt', 1, 3),
  (4, 'Keypad Cửa Phòng Khách', 'Đóng', 1, 6),
  (5, 'Cảm biến Khí Gas Phòng Bếp', 'Hoạt Động', 3, 2),
  (6, 'Đèn Phòng Khách', 'Hoạt Động', 1, 4),
  (7, 'Cảm biến DHT22 Phòng Ngủ', 'Hoạt Động', 2, 1),
  (8, 'Máy lạnh Phòng Ngủ', 'Tắt', 2, 3),
  (9, 'Đèn Phòng Ngủ', 'Tắt', 2, 4),
  (10, 'Đèn Phòng Bếp', 'Hoạt Động', 3, 4),
  (11, 'Máy lạnh Phòng Bếp', 'Tắt', 3, 3),
  (12, 'Cảm biến DHT22 Phòng Bếp', 'Hoạt Động', 3, 1),
  (13, 'Quạt Phòng Khách', 'Hoạt Động', 1, 5),
  (14, 'Rèm cửa Phòng Khách', 'Mở', 1, 7),
  (15, 'Quạt Phòng Ngủ', 'Tắt', 2, 5),
  (16, 'Rèm cửa Phòng Ngủ', 'Đóng', 2, 7),
  (17, 'Quạt Phòng Bếp', 'Hoạt Động', 3, 5);

INSERT OR REPLACE INTO keypass (id_key, id_thietbi, keypad) VALUES
  (1, 4, '1234');

INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES
  (1,'NhietDo',28.4,datetime('now','+7 hours','-38 minutes')),(1,'DoAm',64.2,datetime('now','+7 hours','-38 minutes')),
  (7,'NhietDo',26.5,datetime('now','+7 hours','-38 minutes')),(7,'DoAm',68.0,datetime('now','+7 hours','-38 minutes')),
  (12,'NhietDo',30.2,datetime('now','+7 hours','-38 minutes')),(12,'DoAm',59.5,datetime('now','+7 hours','-38 minutes')),(5,'Gas',238,datetime('now','+7 hours','-38 minutes')),
  (1,'NhietDo',28.7,datetime('now','+7 hours','-34 minutes')),(1,'DoAm',63.8,datetime('now','+7 hours','-34 minutes')),
  (7,'NhietDo',26.4,datetime('now','+7 hours','-34 minutes')),(7,'DoAm',68.5,datetime('now','+7 hours','-34 minutes')),
  (12,'NhietDo',30.8,datetime('now','+7 hours','-34 minutes')),(12,'DoAm',58.9,datetime('now','+7 hours','-34 minutes')),(5,'Gas',246,datetime('now','+7 hours','-34 minutes')),
  (1,'NhietDo',29.1,datetime('now','+7 hours','-30 minutes')),(1,'DoAm',63.1,datetime('now','+7 hours','-30 minutes')),
  (7,'NhietDo',26.2,datetime('now','+7 hours','-30 minutes')),(7,'DoAm',69.1,datetime('now','+7 hours','-30 minutes')),
  (12,'NhietDo',31.4,datetime('now','+7 hours','-30 minutes')),(12,'DoAm',58.2,datetime('now','+7 hours','-30 minutes')),(5,'Gas',255,datetime('now','+7 hours','-30 minutes'));

INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES
  (1,'NhietDo',29.5,datetime('now','+7 hours','-26 minutes')),(1,'DoAm',62.6,datetime('now','+7 hours','-26 minutes')),
  (7,'NhietDo',26.0,datetime('now','+7 hours','-26 minutes')),(7,'DoAm',69.4,datetime('now','+7 hours','-26 minutes')),
  (12,'NhietDo',32.0,datetime('now','+7 hours','-26 minutes')),(12,'DoAm',57.6,datetime('now','+7 hours','-26 minutes')),(5,'Gas',274,datetime('now','+7 hours','-26 minutes')),
  (1,'NhietDo',29.8,datetime('now','+7 hours','-22 minutes')),(1,'DoAm',62.0,datetime('now','+7 hours','-22 minutes')),
  (7,'NhietDo',25.9,datetime('now','+7 hours','-22 minutes')),(7,'DoAm',70.0,datetime('now','+7 hours','-22 minutes')),
  (12,'NhietDo',32.5,datetime('now','+7 hours','-22 minutes')),(12,'DoAm',57.1,datetime('now','+7 hours','-22 minutes')),(5,'Gas',290,datetime('now','+7 hours','-22 minutes')),
  (1,'NhietDo',29.4,datetime('now','+7 hours','-18 minutes')),(1,'DoAm',62.5,datetime('now','+7 hours','-18 minutes')),
  (7,'NhietDo',26.1,datetime('now','+7 hours','-18 minutes')),(7,'DoAm',69.6,datetime('now','+7 hours','-18 minutes')),
  (12,'NhietDo',32.1,datetime('now','+7 hours','-18 minutes')),(12,'DoAm',58.0,datetime('now','+7 hours','-18 minutes')),(5,'Gas',268,datetime('now','+7 hours','-18 minutes'));

INSERT INTO dulieuthuthap (id_thietbi, loaidulieu, giatri, thoigian) VALUES
  (1,'NhietDo',29.0,datetime('now','+7 hours','-14 minutes')),(1,'DoAm',63.2,datetime('now','+7 hours','-14 minutes')),
  (7,'NhietDo',26.3,datetime('now','+7 hours','-14 minutes')),(7,'DoAm',69.0,datetime('now','+7 hours','-14 minutes')),
  (12,'NhietDo',31.6,datetime('now','+7 hours','-14 minutes')),(12,'DoAm',58.8,datetime('now','+7 hours','-14 minutes')),(5,'Gas',252,datetime('now','+7 hours','-14 minutes')),
  (1,'NhietDo',28.9,datetime('now','+7 hours','-10 minutes')),(1,'DoAm',63.7,datetime('now','+7 hours','-10 minutes')),
  (7,'NhietDo',26.5,datetime('now','+7 hours','-10 minutes')),(7,'DoAm',68.4,datetime('now','+7 hours','-10 minutes')),
  (12,'NhietDo',31.2,datetime('now','+7 hours','-10 minutes')),(12,'DoAm',59.3,datetime('now','+7 hours','-10 minutes')),(5,'Gas',244,datetime('now','+7 hours','-10 minutes')),
  (1,'NhietDo',29.2,datetime('now','+7 hours','-6 minutes')),(1,'DoAm',63.1,datetime('now','+7 hours','-6 minutes')),
  (7,'NhietDo',26.6,datetime('now','+7 hours','-6 minutes')),(7,'DoAm',68.1,datetime('now','+7 hours','-6 minutes')),
  (12,'NhietDo',31.5,datetime('now','+7 hours','-6 minutes')),(12,'DoAm',59.0,datetime('now','+7 hours','-6 minutes')),(5,'Gas',260,datetime('now','+7 hours','-6 minutes')),
  (1,'NhietDo',29.4,datetime('now','+7 hours','-2 minutes')),(1,'DoAm',62.8,datetime('now','+7 hours','-2 minutes')),
  (7,'NhietDo',26.4,datetime('now','+7 hours','-2 minutes')),(7,'DoAm',68.6,datetime('now','+7 hours','-2 minutes')),
  (12,'NhietDo',31.8,datetime('now','+7 hours','-2 minutes')),(12,'DoAm',58.7,datetime('now','+7 hours','-2 minutes')),(5,'Gas',251,datetime('now','+7 hours','-2 minutes'));

INSERT INTO lichsuhoatdong (id_thietbi, username, hanhdong, thoigian) VALUES
  (6,'admin','Bật đèn',datetime('now','+7 hours','-25 minutes')),
  (13,'admin','Bật quạt',datetime('now','+7 hours','-22 minutes')),
  (4,'admin','Nhập Mật Khẩu Thành Công',datetime('now','+7 hours','-18 minutes')),
  (10,'admin','Bật đèn',datetime('now','+7 hours','-12 minutes')),
  (17,'admin','Bật quạt',datetime('now','+7 hours','-10 minutes')),
  (8,'user','Tắt máy lạnh',datetime('now','+7 hours','-5 minutes'));

CREATE TABLE IF NOT EXISTS safety_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  level TEXT NOT NULL DEFAULT 'normal',
  reason TEXT NOT NULL DEFAULT 'Môi trường ổn định',
  gas REAL NOT NULL DEFAULT 248,
  gas_avg REAL NOT NULL DEFAULT 248,
  temp REAL NOT NULL DEFAULT 31.2,
  temp_rate REAL NOT NULL DEFAULT 0,
  flame INTEGER NOT NULL DEFAULT 0,
  consecutive_high INTEGER NOT NULL DEFAULT 0,
  playbook_active INTEGER NOT NULL DEFAULT 0,
  silenced INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')),
  updated_by TEXT NOT NULL DEFAULT 'system'
);

CREATE TABLE IF NOT EXISTS incidents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  status TEXT NOT NULL DEFAULT 'active',
  severity TEXT NOT NULL DEFAULT 'critical',
  room_name TEXT NOT NULL DEFAULT 'Phòng Bếp',
  reason TEXT NOT NULL,
  peak_gas REAL NOT NULL DEFAULT 0,
  peak_temp REAL NOT NULL DEFAULT 0,
  peak_temp_rate REAL NOT NULL DEFAULT 0,
  flame_detected INTEGER NOT NULL DEFAULT 0,
  playbook_actions TEXT NOT NULL DEFAULT '[]',
  started_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours')),
  acknowledged_at TEXT,
  resolved_at TEXT,
  response_seconds INTEGER,
  acknowledged_by TEXT,
  resolved_by TEXT,
  note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS scenes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'home',
  color TEXT NOT NULL DEFAULT '#38bdf8',
  actions_json TEXT NOT NULL DEFAULT '[]',
  last_triggered_at TEXT,
  last_triggered_by TEXT
);

CREATE TABLE IF NOT EXISTS schedules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  scene_slug TEXT NOT NULL,
  time_hhmm TEXT NOT NULL,
  days_mask TEXT NOT NULL DEFAULT 'daily',
  enabled INTEGER NOT NULL DEFAULT 1,
  last_run_date TEXT,
  created_by TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL DEFAULT (datetime('now', '+7 hours'))
);

INSERT OR IGNORE INTO safety_state (id) VALUES (1);
