<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Kết nối thất bại: " . $conn->connect_error);

if (isset($_POST['capnhat'])) {
    $id = $_POST['id'];
    $ten = $_POST['TenThietBi'];
    $trangthai = $_POST['Trangthai'];
    $phong = $_POST['Phong_id'];
    $loai = $_POST['type_id'];

    $sql = "UPDATE thietbi SET TenThietBi='$ten', Trangthai='$trangthai', Phong_id=$phong, type_id=$loai WHERE id_ThietBi=$id";
    if ($conn->query($sql)) {
        header('Location: quanli.php?page=thietbi');
    } else {
        echo "Lỗi: " . $conn->error;
    }
}
if (isset($_POST['them'])) {
    $ten = $_POST['TenThietBi'];
    $trangthai = $_POST['Trangthai'];
    $phong = $_POST['Phong_id'];
    $loai = $_POST['type_id'];

    $sql = "INSERT INTO thietbi (TenThietBi, Trangthai, Phong_id, type_id) VALUES ('$ten', '$trangthai', $phong, $loai)";
    if ($conn->query($sql)) {
        header('Location: quanli.php?page=thietbi');
    } else {
        echo "Lỗi khi thêm: " . $conn->error;
    }
}


if (isset($_GET['xuly']) && $_GET['xuly'] === 'xoa' && isset($_GET['id'])) {
    $id = $_GET['id'];
    $conn->query("DELETE FROM thietbi WHERE id_ThietBi = $id");
    header('Location: quanli.php?page=thietbi');
}
?>
