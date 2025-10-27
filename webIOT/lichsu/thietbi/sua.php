<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$id = $_GET['id'];
$sql = "SELECT * FROM thietbi WHERE id_ThietBi = $id";
$row = $conn->query($sql)->fetch_assoc();

// Lấy danh sách phòng
$phongs = $conn->query("SELECT * FROM phong");

// Lấy danh sách loại
$types = $conn->query("SELECT * FROM loaithietbi");
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Sửa thiết bị</title>
    <style>
        form { max-width: 500px; margin: auto; background: white; padding: 20px; box-shadow: 0 0 10px #ccc; }
        label { display: block; margin-top: 10px; }
        input, select { width: 100%; padding: 8px; margin-top: 5px; }
        button { margin-top: 15px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; }
    </style>
</head>
<body>
    <h2 style="text-align:center;">Sửa thiết bị</h2>
    <form action="quanli.php?page=thietbi&query=xuly" method="POST">
        <input type="hidden" name="id" value="<?= $row['id_ThietBi'] ?>">
        <label>Tên thiết bị:</label>
        <input type="text" name="TenThietBi" value="<?= $row['TenThietBi'] ?>" required>

        <label>Trạng thái:</label>
        <input type="text" name="Trangthai" value="<?= $row['Trangthai'] ?>" required>

        <label>Phòng:</label>
        <select name="Phong_id">
            <?php while ($p = $phongs->fetch_assoc()): ?>
                <option value="<?= $p['id_phong'] ?>" <?= $p['id_phong'] == $row['Phong_id'] ? 'selected' : '' ?>><?= $p['Tenphong'] ?></option>
            <?php endwhile; ?>
        </select>

        <label>Loại thiết bị:</label>
        <select name="type_id">
            <?php while ($t = $types->fetch_assoc()): ?>
                <option value="<?= $t['type_id'] ?>" <?= $t['type_id'] == $row['type_id'] ? 'selected' : '' ?>><?= $t['TenLoai'] ?></option>
            <?php endwhile; ?>
        </select>

        <button type="submit" name="capnhat">Cập nhật</button>
    </form>
</body>
</html>
