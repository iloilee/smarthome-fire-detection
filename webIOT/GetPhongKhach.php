<?php
include("config/config.php");
$temp = isset($_GET['temp']) ? floatval($_GET['temp']) : null;
$humi = isset($_GET['humi']) ? floatval($_GET['humi']) : null;

// --- Trả về motion_status cho AJAX ---
if (isset($_GET['motion_status'])) {
    $motion = "Không xác định";
    if (file_exists("motion_status.txt")) {
        $saved = trim(file_get_contents("motion_status.txt"));
        if ($saved === "CoNguoi") $motion = "Phát hiện chuyển động: Có người!";
        else if ($saved === "KoCo") $motion = "Không phát hiện chuyển động!";
    }
    echo $motion;
    exit;
}

function insertData($conn, $id_thietbi, $loaidulieu, $giatri) {
    $stmt = $conn->prepare("INSERT INTO dulieuthuthap (id_thietbi, Loaidulieu, GiaTri, ThoiGian) VALUES (?, ?, ?, NOW())");
    $stmt->bind_param("isd", $id_thietbi, $loaidulieu, $giatri);
    $stmt->execute();
    $stmt->close();
}

// Ghi dữ liệu cảm biến nếu có
if ($temp !== null) insertData($conn, 1, 'NhietDo', $temp);
if ($humi !== null) insertData($conn, 1, 'DoAm', $humi);
echo "✅ Du lieu duoc ghi thanh cong!";

// --- Kiểm tra mật khẩu ---
$password = $_GET['pass'] ?? null;  
if ($password === null) {
    echo "INVALID";
    $conn->close();
    exit;
}

$stmt = $conn->prepare("SELECT * FROM keypass WHERE keypad = ?");
$stmt->bind_param("s", $password);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo "OK";
} else {
    echo "INVALID";
}

$stmt->close();
$conn->close();
?>
