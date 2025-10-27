<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
$thongbao = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $hanhdong = $_POST['hanhdong'];

    $stmt = $conn->prepare("UPDATE lichsuhoatdong SET HanhDong = ? WHERE lichsu_id = ?");
    $stmt->bind_param("si", $hanhdong, $id);
    if ($stmt->execute()) {
        header('Location: quanli.php?page=maylanh');
    } else {
        $thongbao = "❌ Có lỗi xảy ra khi cập nhật.";
    }
    $stmt->close();
}

// Lấy dữ liệu hiện tại
$sql = "SELECT l.ThoiGian, l.username, l.HanhDong, p.tenphong
        FROM lichsuhoatdong l
        JOIN thietbi t ON l.id_thietbi = t.id_thietbi
        JOIN phong p ON t.phong_id = p.id_phong
        WHERE l.lichsu_id = $id";
$result = $conn->query($sql);
$data = $result->fetch_assoc();

$conn->close();
?>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Sửa hành động</title>
    <style>
        body {
            font-family: Arial;
            background: #f0f8ff;
            padding: 30px;
        }

        .form-container {
            background: white;
            padding: 20px;
            width: 400px;
            margin: auto;
            border-radius: 10px;
            box-shadow: 0 0 10px #ccc;
        }

        h2 {
            color: #0288d1;
            margin-bottom: 20px;
        }

        label {
            display: block;
            margin-top: 10px;
        }

        input[type="text"] {
            width: 100%;
            padding: 8px;
        }

        input[type="submit"] {
            background-color: #0288d1;
            color: white;
            border: none;
            padding: 10px;
            margin-top: 15px;
            border-radius: 6px;
            cursor: pointer;
        }

        input[type="submit"]:hover {
            background-color: #0277bd;
        }

        .notice {
            margin-top: 10px;
            color: green;
        }
    </style>
</head>
<body>
<div class="form-container">
    <h2>Sửa hành động máy lạnh</h2>
    <form method="POST">
        <label>Thời gian:</label>
        <input type="text" value="<?= $data['ThoiGian'] ?>" disabled>

        <label>Người dùng:</label>
        <input type="text" value="<?= $data['username'] ?>" disabled>

        <label>Phòng:</label>
        <input type="text" value="<?= $data['tenphong'] ?>" disabled>

        <label>Hành động:</label>
        <input type="text" name="hanhdong" value="<?= htmlspecialchars($data['HanhDong']) ?>" required>

        <input type="submit" value="Cập nhật">
    </form>
    <?php if ($thongbao): ?>
        <p class="notice"><?= $thongbao ?></p>
    <?php endif; ?>
</div>
</body>
</html>
