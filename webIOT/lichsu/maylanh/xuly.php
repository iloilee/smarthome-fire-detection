<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

if (isset($_GET['xuly']) && $_GET['xuly'] === 'xoa' && isset($_GET['id'])) {
    $id = intval($_GET['id']);
    $sql = "DELETE FROM lichsuhoatdong WHERE lichsu_id = $id";
    if ($conn->query($sql)) {
        echo "<script>alert('✅ Xóa bản ghi thành công!'); window.location.href='quanli.php?page=maylanh';</script>";
    } else {
        echo "<script>alert('❌ Xóa thất bại!'); window.history.back();</script>";
    }
} else {
    echo "<script>alert('❌ Tham số không hợp lệ!'); window.history.back();</script>";
}

$conn->close();
?>
