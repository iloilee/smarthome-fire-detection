<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
$thongbao = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $giatri = floatval($_POST['giatri']);

    $stmt = $conn->prepare("UPDATE dulieuthuthap SET GiaTri = ? WHERE id_dulieu = ?");
    $stmt->bind_param("di", $giatri, $id);
    if ($stmt->execute()) {
        header('Location: quanli.php?page=nhietdo');
    } else {
        $thongbao = "❌ Có lỗi xảy ra khi cập nhật.";
    }
    $stmt->close();
}

// Lấy dữ liệu hiện tại
$sql = "SELECT d.GiaTri, d.ThoiGian, p.tenphong
        FROM dulieuthuthap d
        JOIN thietbi t ON d.id_thietbi = t.id_thietbi
        JOIN phong p ON t.phong_id = p.id_phong
        WHERE d.id_dulieu = $id";
$result = $conn->query($sql);
$data = $result->fetch_assoc();

$conn->close();
?>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Sửa dữ liệu nhiệt độ</title>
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

        input[type="text"],
        input[type="number"] {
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
    <h2>Sửa dữ liệu nhiệt độ</h2>
    <form method="POST">
        <label>Thời gian:</label>
        <input type="text" value="<?= $data['ThoiGian'] ?>" disabled>

        <label>Phòng:</label>
        <input type="text" value="<?= $data['tenphong'] ?>" disabled>

        <label>Giá trị nhiệt độ (°C):</label>
        <input type="number" step="0.1" name="giatri" value="<?= $data['GiaTri'] ?>" required>

        <input type="submit" value="Cập nhật">
    </form>
    <?php if ($thongbao): ?>
        <p class="notice"><?= $thongbao ?></p>
    <?php endif; ?>
</div>
</body>
</html>
