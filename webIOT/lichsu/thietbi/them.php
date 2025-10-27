<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$phongs = $conn->query("SELECT * FROM phong");
$types = $conn->query("SELECT * FROM loaithietbi");
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Thêm thiết bị</title>
    <style>
        form {
            max-width: 500px;
            margin: auto;
            background: white;
            padding: 20px;
            box-shadow: 0 0 10px #ccc;
        }
        label {
            display: block;
            margin-top: 10px;
        }
        input, select {
            width: 100%;
            padding: 8px;
            margin-top: 5px;
        }
        button {
            margin-top: 15px;
            padding: 10px 20px;
            background: #28a745;
            color: white;
            border: none;
            border-radius: 4px;
        }
        .btn-action {
            text-decoration: none;
            padding: 6px 12px;
            margin: 2px;
            border-radius: 6px;
            font-size: 14px;
            color: white;
            background-color: #007bff;
            transition: background-color 0.2s ease;
        }

        .btn-action:hover {
            background-color: #0056b3;
        }
    </style>
</head>
<body>
    <h2 style="text-align:center;">Thêm thiết bị mới</h2>
    <form action="quanli.php?page=thietbi&query=xuly" method="POST">
        <label>Tên thiết bị:</label>
        <input type="text" name="TenThietBi" required>

        <label>Trạng thái:</label>
        <input type="text" name="Trangthai" required>

        <label>Phòng:</label>
        <select name="Phong_id" required>
            <?php while ($p = $phongs->fetch_assoc()): ?>
                <option value="<?= $p['id_phong'] ?>"><?= $p['Tenphong'] ?></option>
            <?php endwhile; ?>
        </select>

        <label>Loại thiết bị:</label>
        <select name="type_id" required>
            <?php while ($t = $types->fetch_assoc()): ?>
                <option value="<?= $t['type_id'] ?>"><?= $t['TenLoai'] ?></option>
            <?php endwhile; ?>
        </select>

        <button type="submit" name="them">Thêm thiết bị</button>
        <a class="btn-action" href="?page=thietbi">Quay Lại</a> 
       
    </form>
   
</body>
</html>
