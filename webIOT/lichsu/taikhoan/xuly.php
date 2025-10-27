<?php
include("../config/config.php");

// Xử lý cập nhật
if (isset($_POST['capnhat'])) {
    $username = $_POST['username'];
    $tennguoidung = $_POST['tennguoidung'];
    $loaiTK = $_POST['loaiTK'];

    // Nếu có thay đổi mật khẩu
    if (!empty($_POST['matkhau'])) {
        $matkhau = md5($_POST['matkhau']); // mã hóa MD5
        $sql_update = "UPDATE taikhoan SET Tennguoidung='$tennguoidung', matkhau='$matkhau', loaiTK='$loaiTK' WHERE username='$username'";
    } else {
        $sql_update = "UPDATE taikhoan SET Tennguoidung='$tennguoidung', loaiTK='$loaiTK' WHERE username='$username'";
    }

    mysqli_query($conn, $sql_update);
    header('Location: quanli.php?page=taikhoan');
    exit();
}

// Xử lý xóa
if (isset($_GET['xuly']) && $_GET['xuly'] == 'xoa') {
    $username = $_GET['username'];
    $sql_delete = "DELETE FROM taikhoan WHERE username='$username'";
    mysqli_query($conn, $sql_delete);
    header('Location: quanli.php?page=taikhoan');
    exit();
}
