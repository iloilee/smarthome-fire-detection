<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;
$thongbao = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $giatri = $_POST['giatri'];

    $stmt = $conn->prepare("UPDATE dulieuthuthap SET GiaTri = ? WHERE id_dulieu = ?");
    $stmt->bind_param("di", $giatri, $id);
    if ($stmt->execute()) {
        header('Location: quanli.php?page=khigas');
    } else {
        $thongbao = "❌ Có lỗi xảy ra.";
    }
    $stmt->close();
}

// Lấy dữ liệu để hiển thị
$sql = "SELECT d.id_dulieu, d.GiaTri, d.ThoiGian, p.tenphong 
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
    <title>Sửa dữ liệu khí gas</title>
    <style>
        body {
            font-family: Arial;
            background: #f0f8ff;
            padding: 30px;
        }
        .form-container {
            background: #fff;
            padding: 20px;
            width: 400px;
            margin: auto;
            border-radius: 10px;
            box-shadow: 0 0 10px #ccc;
        }
        h2 {
            color: #0288d1;
        }
        label, input {
            display: block;
            width: 100%;
            margin: 10px 0;
        }
        input[type="number"] {
            padding: 8px;
        }
        .btn-submit {
            background: #0288d1;
            color: white;
            border: none;
            padding: 10px;
            border-radius: 6px;
            cursor: pointer;
        }
        .btn-submit:hover {
            background: #0277bd;
        }
        .notice {
            color: green;
            margin-top: 10px;
        }
    </style>
</head>
<body>
<div class="form-container">
    <h2>Sửa dữ liệu khí gas</h2>
    <form method="POST" >
        <label>Thời gian:</label>
        <input type="text" value="<?= $data['ThoiGian'] ?>" disabled>

        <label>Phòng:</label>
        <input type="text" value="<?= $data['tenphong'] ?>" disabled>

        <label>Giá trị:</label>
        <input type="number" name="giatri" step="0.01" value="<?= $data['GiaTri'] ?>" required>

        <input type="submit" class="btn-submit" value="Cập nhật">
    </form>
    <?php if ($thongbao): ?>
        <p class="notice"><?= $thongbao ?></p>
    <?php endif; ?>
</div>
</body>
</html>
