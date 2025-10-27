<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Lỗi kết nối: " . $conn->connect_error);

$limit = 10;
$page = isset($_GET['page_no']) && is_numeric($_GET['page_no']) ? (int)$_GET['page_no'] : 1;
$offset = ($page - 1) * $limit;

// Đếm tổng số dòng
$count_sql = "
    SELECT COUNT(*) as total FROM dulieuthuthap d
    JOIN thietbi t ON d.id_thietbi = t.id_thietbi
    WHERE d.id_thietbi IN (1,7,12) AND d.LoaiDuLieu = 'NhietDo'
";
$count_result = $conn->query($count_sql);
$total_rows = $count_result->fetch_assoc()['total'];
$total_pages = ceil($total_rows / $limit);

// Truy vấn phân trang
$sql = "
    SELECT d.id_dulieu,d.GiaTri, d.ThoiGian, p.tenphong
    FROM dulieuthuthap d
    JOIN thietbi t ON d.id_thietbi = t.id_thietbi
    JOIN phong p ON t.phong_id = p.id_phong
    WHERE d.id_thietbi IN (1,7,12) AND d.LoaiDuLieu = 'NhietDo'
    ORDER BY d.ThoiGian DESC
    LIMIT $limit OFFSET $offset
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
    <title>Lịch sử nhiệt độ</title>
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
        .table-container, .chart-container {
            background: white;
            padding: 10px 20px;
            box-shadow: 0 0 10px #ccc;
            border-radius: 8px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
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
        .pagination {
            margin-top: 20px;
            text-align: center;
        }
        .pagination a {
            color: #007bff;
            padding: 6px 12px;
            margin: 0 3px;
            border: 1px solid #007bff;
            border-radius: 4px;
            text-decoration: none;
            font-weight: bold;
        }
        .pagination a.active, .pagination a:hover {
            background-color: #007bff;
            color: white;
        }
        canvas {
            width: 100% !important;
            height: 400px !important;
        }
    </style>
</head>
<body>

<div class="container">
    <h1>Lịch sử nhiệt độ</h1>

    <div class="table-container">
        <table>
            <tr><th>Thời gian</th><th>Giá trị (°C)</th><th>Phòng</th><th>Quản Lí</th></tr>
            <?php foreach ($rows as $row): ?>
                <tr>
                    <td><?= $row['ThoiGian'] ?></td>
                    <td><?= $row['GiaTri'] ?></td>
                    <td><?= $row['tenphong'] ?></td>
                    <td>
                        <a href="?page=nhietdo&query=sua&id=<?= $row['id_dulieu'] ?>" class="btn-action">📝 Sửa</a>
                        <a href="?page=nhietdo&query=xuly&xuly=xoa&id=<?= $row['id_dulieu'] ?>" onclick="return confirm('Xác nhận xóa bản ghi này?')" class="btn-action">🗑️ Xóa</a>
                    </td>
                </tr>
            <?php endforeach; ?>
        </table>
    </div>

    <div class="pagination">
        <?php if ($page > 1): ?>
            <a href="?page=nhietdo&page_no=<?= $page - 1 ?>">« Trước</a>
        <?php endif; ?>

        <?php for ($i = 1; $i <= $total_pages; $i++): ?>
            <a href="?page=nhietdo&page_no=<?= $i ?>" class="<?= ($i == $page) ? 'active' : '' ?>"><?= $i ?></a>
        <?php endfor; ?>

        <?php if ($page < $total_pages): ?>
            <a href="?page=nhietdo&page_no=<?= $page + 1 ?>">Sau »</a>
        <?php endif; ?>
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
            label: 'Nhiệt độ (°C)',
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
