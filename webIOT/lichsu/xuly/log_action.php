<?php
include("../../config/config.php");
session_start();

if (isset($_POST['id_thietbi'], $_POST['hanhdong']) && isset($_SESSION['dangky'])) {
    $id_thietbi = intval($_POST['id_thietbi']);
    $hanhdong = $conn->real_escape_string($_POST['hanhdong']);
    $username = $conn->real_escape_string($_SESSION['dangky']);  

    $sql = "INSERT INTO lichsuhoatdong (id_thietbi, username, HanhDong,ThoiGian)
            VALUES ($id_thietbi, '$username', '$hanhdong',NOW())";

    if ($conn->query($sql) === TRUE) {
        echo "success";
    } else {
        echo "Lỗi: " . $conn->error;
    }
} else {
    echo "Thiếu dữ liệu hoặc chưa đăng nhập.";
}
?>
