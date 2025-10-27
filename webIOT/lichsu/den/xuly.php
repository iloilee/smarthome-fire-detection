<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) {
    die("Lỗi kết nối: " . $conn->connect_error);
}

if (isset($_GET['id'])) {
    $id = intval($_GET['id']); // bảo vệ kiểu int

    // Kiểm tra tồn tại bản ghi trước khi xóa (tuỳ chọn)
    $check = $conn->query("SELECT lichsu_id FROM lichsuhoatdong WHERE lichsu_id = $id");
    if ($check->num_rows == 0) {
        echo "Bản ghi không tồn tại.";
        exit;
    }

    // Thực hiện xóa
    $sql = "DELETE FROM lichsuhoatdong WHERE lichsu_id = $id";
    if ($conn->query($sql) === TRUE) {
        // Xóa thành công -> chuyển về trang danh sách
        header("Location: quanli.php?page=den"); // chỉnh lại đường dẫn về trang danh sách của bạn
        exit;
    } else {
        echo "Lỗi khi xóa bản ghi: " . $conn->error;
    }
} else {
    echo "ID bản ghi không hợp lệ.";
}

$conn->close();
?>
