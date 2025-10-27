<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

// Phân trang
$limit = 10;
$page = isset($_GET['page_num']) ? (int)$_GET['page_num'] : 1;
if ($page < 1) $page = 1;
$start = ($page - 1) * $limit;

// Đếm tổng số bản ghi
$count_sql = "
    SELECT COUNT(*) as total
    FROM lichsuhoatdong l
    JOIN thietbi t ON l.id_thietbi = t.id_thietbi
    WHERE l.id_thietbi = 4
";
$count_result = $conn->query($count_sql);
$total_row = $count_result->fetch_assoc();
$total_records = $total_row['total'];
$total_pages = ceil($total_records / $limit);

// Truy vấn có phân trang
$sql = "
    SELECT l.ThoiGian, l.username, l.HanhDong, p.tenphong
    FROM lichsuhoatdong l
    JOIN thietbi t ON l.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE l.id_thietbi = 4
    ORDER BY l.ThoiGian DESC
    LIMIT $start, $limit
";
$result = $conn->query($sql);
?>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Lịch sử thiết bị Keypad</title>
    <style>
        h1 {
            color: #007bff;
            margin-bottom: 20px;
        }

        .container {
            max-width: 1200px;
            margin: auto;
            display: flex;
            flex-direction: column;
            gap: 25px;
        }

        .table-container {
            background: white;
            padding: 10px;
            box-shadow: 0 0 10px #ccc;
            border-radius: 8px;
            overflow-x: auto;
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

        /* Phân trang */
        .pagination {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-top: 10px;
        }

        .pagination a {
            padding: 6px 12px;
            border: 1px solid #0288d1;
            border-radius: 6px;
            text-decoration: none;
            color: #0288d1;
            transition: 0.3s;
        }

        .pagination a:hover {
            background-color: #0288d1;
            color: white;
        }

        .pagination a.active {
            background-color: #0288d1;
            color: white;
            font-weight: bold;
            pointer-events: none;
        }
    </style>
</head>
<body>
<div class="container">
    <h1>Lịch sử hoạt động thiết bị Keypad</h1>
    <div class="table-container">
        <table>
            <tr>
                <th>Thời gian</th>
                <th>Người dùng</th>
                <th>Hành động</th>
                <th>Phòng</th>
            </tr>
            <?php while($row = $result->fetch_assoc()): ?>
                <tr>
                    <td><?= $row['ThoiGian'] ?></td>
                    <td><?= htmlspecialchars($row['username']) ?></td>
                    <td><?= htmlspecialchars($row['HanhDong']) ?></td>
                    <td><?= htmlspecialchars($row['tenphong']) ?></td>
                </tr>
            <?php endwhile; ?>
        </table>
    </div>

    <!-- Phân trang -->
    <div class="pagination">
        <?php for ($i = 1; $i <= $total_pages; $i++): ?>
            <a href="?page=keypad&page_num=<?= $i ?>" class="<?= ($i == $page) ? 'active' : '' ?>">
                <?= $i ?>
            </a>
        <?php endfor; ?>
    </div>
</div>
<?php $conn->close(); ?>
</body>
</html>
