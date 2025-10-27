<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$limit = 10; // số bản ghi mỗi trang
$page = isset($_GET['trang']) && is_numeric($_GET['trang']) ? (int)$_GET['trang'] : 1;
$offset = ($page - 1) * $limit;

// Đếm tổng số bản ghi
$count_sql = "
    SELECT COUNT(*) AS total
    FROM lichsuhoatdong l
    JOIN thietbi t ON l.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE l.id_thietbi IN (6, 9, 10)
";
$total_result = $conn->query($count_sql);
$total_rows = $total_result->fetch_assoc()['total'];
$total_pages = ceil($total_rows / $limit);

// Lấy dữ liệu theo trang
$sql = "
    SELECT l.lichsu_id, l.ThoiGian, l.username, l.HanhDong, p.tenphong
    FROM lichsuhoatdong l
    JOIN thietbi t ON l.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE l.id_thietbi IN (6, 9, 10)
    ORDER BY l.ThoiGian DESC
    LIMIT $limit OFFSET $offset
";
$result = $conn->query($sql);
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Lịch sử thiết bị</title>
    <style>
        h1 {
            color: #007bff;
            margin-bottom: 20px;
        }

        .container {
            max-width: 1300px;
            margin: auto;
            display: flex;
            flex-direction: column;
            gap: 25px;
        }

        .table-container {
            background: white;
            padding: 10px;
            box-shadow: 0 0 10px #ccc;
            overflow-x: auto;
            border-radius: 8px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th, td {
            padding: 10px;
            border: 1px solid #ccc;
            text-align: center;
        }

        th {
            background-color: #0288d1;
            color: white;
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

        /* PHÂN TRANG */
        .pagination {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-top: 20px;
        }

        .pagination a {
            padding: 8px 14px;
            background-color: #0288d1;
            color: white;
            border-radius: 5px;
            text-decoration: none;
            transition: background-color 0.2s ease;
        }

        .pagination a:hover {
            background-color: #01579b;
        }

        .pagination .active {
            background-color: #01579b;
            pointer-events: none;
        }
    </style>
</head>
<body>
<div class="container">
    <h1>Lịch sử hoạt động Đèn</h1>
    <div class="table-container">
        <table>
            <tr>
                <th>Thời gian</th>
                <th>Người dùng</th>
                <th>Hành động</th>
                <th>Phòng</th>
                <th>Quản Lí</th>
            </tr>
            <?php while($row = $result->fetch_assoc()): ?>
                <tr>
                    <td><?= $row['ThoiGian'] ?></td>
                    <td><?= htmlspecialchars($row['username']) ?></td>
                    <td><?= htmlspecialchars($row['HanhDong']) ?></td>
                    <td><?= htmlspecialchars($row['tenphong']) ?></td>
                    <td>
                        <a href="?page=den&query=sua&id=<?= $row['lichsu_id'] ?>" class="btn-action">📝 Sửa</a>
                        <a href="?page=den&query=xuly&xuly=xoa&id=<?= $row['lichsu_id'] ?>" onclick="return confirm('Xác nhận xóa bản ghi này?')" class="btn-action">🗑️ Xóa</a>
                    </td>
                </tr>
            <?php endwhile; ?>
        </table>

        <!-- PHÂN TRANG -->
        <div class="pagination">
            <?php for ($i = 1; $i <= $total_pages; $i++): ?>
                <a href="?page=den&trang=<?= $i ?>" class="<?= ($i == $page) ? 'active' : '' ?>"><?= $i ?></a>
            <?php endfor; ?>
        </div>
    </div>
</div>
<?php $conn->close(); ?>
</body>
</html>
