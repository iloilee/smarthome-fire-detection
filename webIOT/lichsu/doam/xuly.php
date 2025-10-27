
<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action']) && $_POST['action'] === 'sua') {
    // Xử lý sửa
    $id = intval($_POST['id']);
    $giatri = $conn->real_escape_string($_POST['giatri']);
    $thoigian = $conn->real_escape_string($_POST['thoigian']);

    // Kiểm tra dữ liệu hợp lệ có thể thêm

    $sql = "UPDATE dulieuthuthap SET GiaTri='$giatri', ThoiGian='$thoigian' WHERE id_dulieu=$id";
    if ($conn->query($sql) === TRUE) {
        header('Location: quanli.php?page=doam'); // sửa lại đường dẫn về trang quản lý của bạn
        exit;
    } else {
        echo "Lỗi khi cập nhật: " . $conn->error;
    }

} else if (isset($_GET['xuly']) && $_GET['xuly'] === 'xoa' && isset($_GET['id'])) {
    // Xử lý xóa
    $id = intval($_GET['id']);
    $sql = "DELETE FROM dulieuthuthap WHERE id_dulieu=$id";
    if ($conn->query($sql) === TRUE) {
        header('Location: quanli.php?page=doam');
        exit;
    } else {
        echo "Lỗi khi xóa: " . $conn->error;
    }
} else {
    echo "Yêu cầu không hợp lệ.";
}

$conn->close();
?>
