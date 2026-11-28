CREATE DATABASE IF NOT EXISTS `quantrac_moitruong`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `quantrac_moitruong`;

CREATE TABLE IF NOT EXISTS `taikhoan` (
  `username` VARCHAR(100) NOT NULL,
  `Tennguoidung` VARCHAR(150) NOT NULL,
  `matkhau` VARCHAR(255) NOT NULL,
  `loaiTK` TINYINT NOT NULL DEFAULT 0,
  PRIMARY KEY (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `phong` (
  `id_phong` INT NOT NULL AUTO_INCREMENT,
  `Tenphong` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`id_phong`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `loaithietbi` (
  `type_id` INT NOT NULL AUTO_INCREMENT,
  `TenLoai` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `thietbi` (
  `id_ThietBi` INT NOT NULL AUTO_INCREMENT,
  `TenThietBi` VARCHAR(150) NOT NULL,
  `Trangthai` VARCHAR(50) NOT NULL DEFAULT 'Tắt',
  `Phong_id` INT NOT NULL,
  `type_id` INT NOT NULL,
  PRIMARY KEY (`id_ThietBi`),
  KEY `idx_thietbi_phong` (`Phong_id`),
  KEY `idx_thietbi_type` (`type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dulieuthuthap` (
  `id_dulieu` INT NOT NULL AUTO_INCREMENT,
  `id_thietbi` INT NOT NULL,
  `LoaiDuLieu` VARCHAR(50) NOT NULL,
  `GiaTri` DOUBLE NOT NULL,
  `ThoiGian` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_dulieu`),
  KEY `idx_dulieu_thietbi_time` (`id_thietbi`, `ThoiGian`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lichsuhoatdong` (
  `lichsu_id` INT NOT NULL AUTO_INCREMENT,
  `id_thietbi` INT NOT NULL,
  `username` VARCHAR(100) NOT NULL,
  `HanhDong` VARCHAR(255) NOT NULL,
  `ThoiGian` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`lichsu_id`),
  KEY `idx_lichsu_thietbi_time` (`id_thietbi`, `ThoiGian`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `keypass` (
  `id_key` INT NOT NULL AUTO_INCREMENT,
  `id_ThietBi` INT NOT NULL,
  `keypad` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id_key`),
  KEY `idx_keypass_thietbi` (`id_ThietBi`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `taikhoan` (`username`, `Tennguoidung`, `matkhau`, `loaiTK`) VALUES
  ('admin', 'Quản trị viên', MD5('123456'), 1),
  ('user', 'Người dùng', MD5('123456'), 0)
ON DUPLICATE KEY UPDATE
  `Tennguoidung` = VALUES(`Tennguoidung`),
  `matkhau` = VALUES(`matkhau`),
  `loaiTK` = VALUES(`loaiTK`);

INSERT INTO `phong` (`id_phong`, `Tenphong`) VALUES
  (1, 'Phòng Khách'),
  (2, 'Phòng Ngủ'),
  (3, 'Phòng Bếp')
ON DUPLICATE KEY UPDATE
  `Tenphong` = VALUES(`Tenphong`);

INSERT INTO `loaithietbi` (`type_id`, `TenLoai`) VALUES
  (1, 'Cảm biến DHT22'),
  (2, 'Cảm biến Khí Gas'),
  (3, 'Máy lạnh'),
  (4, 'Đèn'),
  (5, 'Quạt'),
  (6, 'Khóa Keypad'),
  (7, 'Rèm cửa')
ON DUPLICATE KEY UPDATE
  `TenLoai` = VALUES(`TenLoai`);

INSERT INTO `thietbi` (`id_ThietBi`, `TenThietBi`, `Trangthai`, `Phong_id`, `type_id`) VALUES
  (1, 'Cảm biến DHT22 Phòng Khách', 'Hoạt Động', 1, 1),
  (3, 'Máy lạnh Phòng Khách', 'Tắt', 1, 3),
  (4, 'Keypad Cửa Phòng Khách', 'Đóng', 1, 6),
  (5, 'Cảm biến Khí Gas Phòng Bếp', 'Hoạt Động', 3, 2),
  (6, 'Đèn Phòng Khách', 'Tắt', 1, 4),
  (7, 'Cảm biến DHT22 Phòng Ngủ', 'Hoạt Động', 2, 1),
  (8, 'Máy lạnh Phòng Ngủ', 'Tắt', 2, 3),
  (9, 'Đèn Phòng Ngủ', 'Tắt', 2, 4),
  (10, 'Đèn Phòng Bếp', 'Tắt', 3, 4),
  (11, 'Máy lạnh Phòng Bếp', 'Tắt', 3, 3),
  (12, 'Cảm biến DHT22 Phòng Bếp', 'Hoạt Động', 3, 1),
  (13, 'Quạt Phòng Khách', 'Tắt', 1, 5),
  (14, 'Rèm cửa Phòng Khách', 'Đóng', 1, 7),
  (15, 'Quạt Phòng Ngủ', 'Tắt', 2, 5),
  (16, 'Rèm cửa Phòng Ngủ', 'Đóng', 2, 7),
  (17, 'Quạt Phòng Bếp', 'Tắt', 3, 5)
ON DUPLICATE KEY UPDATE
  `TenThietBi` = VALUES(`TenThietBi`),
  `Trangthai` = VALUES(`Trangthai`),
  `Phong_id` = VALUES(`Phong_id`),
  `type_id` = VALUES(`type_id`);

INSERT INTO `keypass` (`id_key`, `id_ThietBi`, `keypad`) VALUES
  (1, 4, '1234')
ON DUPLICATE KEY UPDATE
  `id_ThietBi` = VALUES(`id_ThietBi`),
  `keypad` = VALUES(`keypad`);

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 1, 'NhietDo', 28.5, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 1 AND `LoaiDuLieu` = 'NhietDo');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 1, 'DoAm', 65.0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 1 AND `LoaiDuLieu` = 'DoAm');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 7, 'NhietDo', 26.8, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 7 AND `LoaiDuLieu` = 'NhietDo');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 7, 'DoAm', 68.0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 7 AND `LoaiDuLieu` = 'DoAm');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 12, 'NhietDo', 30.2, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 12 AND `LoaiDuLieu` = 'NhietDo');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 12, 'DoAm', 62.0, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 12 AND `LoaiDuLieu` = 'DoAm');

INSERT INTO `dulieuthuthap` (`id_thietbi`, `LoaiDuLieu`, `GiaTri`, `ThoiGian`)
SELECT 5, 'Gas', 245, NOW()
WHERE NOT EXISTS (SELECT 1 FROM `dulieuthuthap` WHERE `id_thietbi` = 5 AND `LoaiDuLieu` = 'Gas');
