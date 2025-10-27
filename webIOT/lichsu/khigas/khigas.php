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
    SELECT COUNT(*) AS total
    FROM dulieuthuthap d
    JOIN thietbi t ON d.id_thietbi = t.id_thietbi
    WHERE d.id_thietbi = 5 AND d.LoaiDuLieu = 'Gas'
";
$count_result = $conn->query($count_sql);
$total_row = $count_result->fetch_assoc();
$total_records = $total_row['total'];
$total_pages = ceil($total_records / $limit);

// Truy vấn dữ liệu phân trang
$sql = "
    SELECT d.id_dulieu, d.GiaTri, d.ThoiGian, p.tenphong
    FROM dulieuthuthap d
    JOIN thietbi t ON d.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE d.id_thietbi = 5 AND d.LoaiDuLieu = 'Gas'
    ORDER BY d.ThoiGian DESC
    LIMIT $start, $limit
";
$result = $conn->query($sql);

$labels = [];
$values = [];
$rooms = [];
$rows = [];

while ($row = $result->fetch_assoc()) {
    $labels[] = $row['ThoiGian'];
    $values[] = $row['GiaTri'];
    $rooms[] = $row['tenphong'];
    $rows[] = $row;
}

$conn->close();

$labels = array_reverse($labels);
$values = array_reverse($values);
$rooms = array_reverse($rooms);
?>

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Lịch sử Khí Gas</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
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
            min-width: 600px;
        }
        th, td {
            padding: 10px;
            border: 1px solid #ccc;
            text-align: center;
            vertical-align: middle;
        }
        th {
            background-color: #0288d1;
            color: white;
        }
        .chart-container {
            background: white;
            padding: 20px;
            box-shadow: 0 0 10px #ccc;
            border-radius: 8px;
            width: 100%;
            max-width: 1200px;
            margin: auto;
        }
        canvas {
            width: 100% !important;
            height: 400px !important;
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
            display: inline-block;
        }
        .btn-action:hover {
            background-color: #0056b3;
        }
        /* Phân trang */
        .pagination {
            display: flex;
            justify-content: center;
            gap: 8px;
            margin-top: 15px;
            flex-wrap: wrap;
        }
        .pagination a {
            padding: 6px 12px;
            border: 1px solid #0288d1;
            border-radius: 6px;
            text-decoration: none;
            color: #0288d1;
            font-weight: 500;
            transition: background-color 0.3s ease;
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
    <h1>Lịch sử Khí Gas</h1>

    <div class="table-container">
        <table>
            <thead>
                <tr><th>Thời gian</th><th>Giá trị</th><th>Phòng</th><th>Quản Lí</th></tr>
            </thead>
            <tbody>
            <?php foreach ($rows as $row): ?>
                <tr>
                    <td><?= htmlspecialchars($row['ThoiGian']) ?></td>
                    <td><?= htmlspecialchars($row['GiaTri']) ?></td>
                    <td><?= htmlspecialchars($row['tenphong']) ?></td>
                    <td>
                        <a href="?page=khigas&query=sua&id=<?= $row['id_dulieu'] ?>" class="btn-action">📝 Sửa</a>
                        <a href="?page=khigas&query=xuly&xuly=xoa&id=<?= $row['id_dulieu'] ?>" onclick="return confirm('Xác nhận xóa bản ghi này?')" class="btn-action">🗑️ Xóa</a>
                    </td>
                </tr>
            <?php endforeach; ?>
            </tbody>
        </table>

        <!-- Phân trang -->
        <div class="pagination">
            <?php if ($page > 1): ?>
                <a href="?page=khigas&page_num=<?= $page - 1 ?>">&laquo; Trước</a>
            <?php endif; ?>

            <?php 
            // Hiển thị khoảng trang quanh trang hiện tại
            $start_page = max(1, $page - 3);
            $end_page = min($total_pages, $page + 3);
            for ($i = $start_page; $i <= $end_page; $i++): ?>
                <a href="?page=khigas&page_num=<?= $i ?>" class="<?= ($i == $page) ? 'active' : '' ?>">
                    <?= $i ?>
                </a>
            <?php endfor; ?>

            <?php if ($page < $total_pages): ?>
                <a href="?page=khigas&page_num=<?= $page + 1 ?>">Sau &raquo;</a>
            <?php endif; ?>
        </div>
    </div>

    <div class="chart-container">
        <canvas id="tempChart"></canvas>
    </div>
</div>

<script>
const ctx = document.getElementById('tempChart').getContext('2d');
const tempChart = new Chart(ctx, {
    type: 'line',
    data: {
        labels: <?= json_encode($labels) ?>,
        datasets: [{
            label: 'Giá trị Gas',
            data: <?= json_encode($values) ?>,
            borderColor: '#0288d1',
            backgroundColor: 'rgba(2, 136, 209, 0.1)',
            fill: true,
            tension: 0.3,
            pointRadius: 3
        }]
    },
    options: {
        responsive: true,
        plugins: {
            legend: { display: true },
            title: { display: false }
        },
        scales: {
            x: {
                ticks: { autoSkip: true, maxTicksLimit: 10 }
            }
        }
    }
});
</script>

</body>
</html>
