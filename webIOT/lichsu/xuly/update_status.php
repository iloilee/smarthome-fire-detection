<?php
include("../../config/config.php"); // Đường dẫn đúng tới file config của bạn

if (isset($_POST['id_ThietBi']) && isset($_POST['Trangthai'])) {
    $id = intval($_POST['id_ThietBi']);
    $trangthai = mysqli_real_escape_string($conn, $_POST['Trangthai']);

    $sql = "UPDATE thietbi SET Trangthai = '$trangthai' WHERE id_ThietBi = $id";
    if ($conn->query($sql) === TRUE) {
        echo "success";
    } else {
        echo "Lỗi: " . $conn->error;
    }
} else {
    echo "Thiếu dữ liệu hoặc chưa đăng nhập.";
}

$conn->close();
?>
