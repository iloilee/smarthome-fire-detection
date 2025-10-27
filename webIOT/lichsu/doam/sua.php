<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

if (!isset($_GET['id'])) {
    die("ID không hợp lệ.");
}

$id = intval($_GET['id']);

// Lấy dữ liệu hiện tại của bản ghi
$sql = "SELECT d.id_dulieu, d.GiaTri, d.ThoiGian, p.tenphong
        FROM dulieuthuthap d
        JOIN thietbi t ON d.id_thietbi = t.id_thietbi
        JOIN phong p ON t.phong_id = p.id_phong
        WHERE d.id_dulieu = $id
        LIMIT 1";

$result = $conn->query($sql);
if ($result->num_rows == 0) {
    die("Bản ghi không tồn tại.");
}

$row = $result->fetch_assoc();
$conn->close();
?>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Sửa dữ liệu</title>
    <style>
        body { font-family: Arial, sans-serif; background: #e3f2fd; padding: 20px; }
        form { max-width: 400px; background: white; padding: 20px; border-radius: 8px; box-shadow: 0 0 10px #ccc; margin: auto;}
        label { display: block; margin-top: 10px; font-weight: bold; }
        input[type="text"], input[type="datetime-local"] {
            width: 100%; padding: 8px; margin-top: 5px; border: 1px solid #ccc; border-radius: 4px;
        }
        button {
            margin-top: 20px;
            padding: 10px 20px;
            background-color: #0288d1;
            color: white;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-size: 16px;
        }
        button:hover {
            background-color: #026fa4;
        }
    </style>
</head>
<body>

<h2 style="text-align:center;">Sửa dữ liệu đo độ ẩm (ID: <?= $row['id_dulieu'] ?>)</h2>

<form method="post" action="quanli.php?page=doam&query=xuly">
    <input type="hidden" name="id" value="<?= $row['id_dulieu'] ?>">
    
    <label>Giá trị (Độ ẩm %):</label>
    <input type="text" name="giatri" required value="<?= htmlspecialchars($row['GiaTri']) ?>">
    
    <label>Thời gian:</label>
    <input type="datetime-local" name="thoigian" required value="<?= date('Y-m-d\TH:i', strtotime($row['ThoiGian'])) ?>">
    
    <button type="submit" name="action" value="sua">Cập nhật</button>
</form>

</body>
</html>
