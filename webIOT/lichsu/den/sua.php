<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$id = $_GET['id'] ?? null;
if (!$id) {
    die("Thiếu ID bản ghi cần sửa.");
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $hanhdong = $conn->real_escape_string($_POST['hanhdong']);
    $update = "UPDATE lichsuhoatdong SET HanhDong = '$hanhdong' WHERE lichsu_id = $id";
    if ($conn->query($update)) {
        header("Location: quanli.php?page=den"); // điều hướng về trang chính
        exit;
    } else {
        echo "Lỗi cập nhật: " . $conn->error;
    }
}

$sql = "
    SELECT l.lichsu_id, l.ThoiGian, l.username, l.HanhDong, p.tenphong
    FROM lichsuhoatdong l
    JOIN thietbi t ON l.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE l.lichsu_id = $id
    LIMIT 1
";
$result = $conn->query($sql);
$data = $result->fetch_assoc();
if (!$data) {
    die("Không tìm thấy bản ghi.");
}
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Sửa hành động</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: #e3f2fd;
            margin: 0;
            padding: 20px;
        }

        h1 {
            color: #0288d1;
            margin-bottom: 20px;
        }

        .form-container {
            max-width: 600px;
            margin: auto;
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 0 10px #ccc;
        }

        label {
            display: block;
            margin-top: 15px;
            font-weight: bold;
        }

        input[type="text"], input[type="datetime-local"] {
            width: 100%;
            padding: 10px;
            margin-top: 5px;
            border-radius: 5px;
            border: 1px solid #ccc;
        }

        input[readonly] {
            background-color: #f5f5f5;
        }

        button {
            margin-top: 20px;
            padding: 10px 20px;
            background-color: #0288d1;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        }

        button:hover {
            background-color: #0277bd;
        }

        a {
            display: inline-block;
            margin-top: 10px;
            text-decoration: none;
            color: #0288d1;
        }
    </style>
</head>
<body>
    <div class="form-container">
        <h1>Sửa hành động thiết bị</h1>
        <form method="POST">
            <label>Thời gian</label>
            <input type="text" value="<?= htmlspecialchars($data['ThoiGian']) ?>" readonly>

            <label>Người dùng</label>
            <input type="text" value="<?= htmlspecialchars($data['username']) ?>" readonly>

            <label>Phòng</label>
            <input type="text" value="<?= htmlspecialchars($data['tenphong']) ?>" readonly>

            <label>Hành động</label>
            <input type="text" name="hanhdong" value="<?= htmlspecialchars($data['HanhDong']) ?>" required>

            <button type="submit">Lưu thay đổi</button>
            <a href="quanli.php?page=den">⬅️ Quay lại</a>
        </form>
    </div>
</body>
</html>
