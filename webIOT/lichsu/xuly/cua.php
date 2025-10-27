<?php
session_start();
include("../../config/config.php");

header('Content-Type: application/json');

$password = $_POST['password'] ?? '';
$phong_id = $_POST['phong_id'] ?? '';

if ($password == '' || $phong_id == '') {
    echo json_encode(['success' => false, 'message' => 'Thiếu dữ liệu']);
    exit;
}


$sql = "SELECT keypass.keypad
        FROM keypass 
        INNER JOIN thietbi ON keypass.id_ThietBi = thietbi.id_ThietBi 
        WHERE thietbi.Phong_id = ? AND thietbi.id_ThietBi = 4 
        LIMIT 1";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $phong_id);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    if ($password === $row['keypad']) {
   
        $username = $_SESSION['dangky'] ?? 'unknown';
        $now = date('Y-m-d H:i:s');
        $insert = $conn->prepare("INSERT INTO lichsuhoatdong (id_thietbi, username, HanhDong, ThoiGian) VALUES (4, ? ,'Nhập Mật Khẩu Thành Công', ?)");
        $insert->bind_param("ss", $username, $now);
        $insert->execute();

        echo json_encode(['success' => true]);
    } else {
        $username = $_SESSION['dangky'] ?? 'unknown';
        $now = date('Y-m-d H:i:s');
        $insert = $conn->prepare("INSERT INTO lichsuhoatdong (id_thietbi, username, HanhDong, ThoiGian) VALUES (4, ? ,'Mở cửa Thất Bại', ?)");
        $insert->bind_param("ss", $username, $now);
        $insert->execute();
        echo json_encode(['success' => false, 'message' => 'Sai mật khẩu']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'Không tìm thấy thiết bị hoặc key']);
}
?>
