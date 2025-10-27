<?php
$conn = new mysqli("localhost", "root", "", "quantrac_moitruong");
if ($conn->connect_error) die("Kết nối thất bại: " . $conn->connect_error);

// Cấu hình phân trang
$limit = 10;
$page = isset($_GET['page_number']) ? (int)$_GET['page_number'] : 1;
$start = ($page - 1) * $limit;

// Đếm tổng số thiết bị
$sql_count = "SELECT COUNT(*) AS total FROM thietbi";
$total_result = $conn->query($sql_count);
$total_row = $total_result->fetch_assoc();
$total_records = $total_row['total'];
$total_pages = ceil($total_records / $limit);

// Truy vấn danh sách thiết bị theo phân trang
$sql = "
    SELECT t.id_ThietBi, t.TenThietBi, t.Trangthai, p.Tenphong, ty.TenLoai
    FROM thietbi t
    JOIN phong p ON t.Phong_id = p.id_phong
    JOIN loaithietbi ty ON t.type_id = ty.type_id
    ORDER BY t.id_ThietBi ASC
    LIMIT $start, $limit
";
$result = $conn->query($sql);
?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Danh sách thiết bị</title>
    <style>
        h1 {
            color: #007bff;
            margin-bottom: 25px;
            font-weight: 600;
            letter-spacing: 0.5px;
        }

        .add-btn {
            display: inline-block;
            margin-bottom: 20px;
            padding: 10px 20px;
            background: linear-gradient(90deg, #007bff, #0056b3);
            color: #fff;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.3s ease;
            box-shadow: 0 3px 8px rgba(0, 123, 255, 0.3);
        }
        .add-btn:hover {
            background: linear-gradient(90deg, #0056b3, #007bff);
            transform: scale(1.05);
        }

        table {
            width: 100%;
            border-collapse: collapse;
            background: #fff;
            border-radius: 16px;
            overflow: hidden;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        th {
            background: #3949ab;
            color: #fff;
            padding: 12px;
            text-align: center;
            font-weight: 600;
            text-transform: uppercase;
        }

        td {
            padding: 10px;
            text-align: center;
            border-bottom: 1px solid #eee;
        }

        tr:nth-child(even) {
            background-color: #f9f9f9;
        }

        .btn {
            display: block;
            width: 90px;
            margin: 4px auto;
            padding: 6px 12px;
            border-radius: 8px;
            text-decoration: none;
            color: #fff;
            font-weight: 500;
            font-size: 14px;
            transition: all 0.25s ease;
        }

        .btn-edit {
            background: linear-gradient(90deg, #007bff, #0056b3);
        }
        .btn-edit:hover {
            transform: scale(1.07);
            box-shadow: 0 2px 6px rgba(0, 123, 255, 0.3);
        }

        .btn-delete {
            background: linear-gradient(90deg, #dc3545, #b02a37);
        }
        .btn-delete:hover {
            transform: scale(1.07);
            box-shadow: 0 2px 6px rgba(220, 53, 69, 0.3);
        }

        .pagination {
            text-align: center;
            margin-top: 25px;
        }

        .pagination a {
            display: inline-block;
            margin: 0 4px;
            padding: 8px 14px;
            background: linear-gradient(90deg, #007bff, #0056b3);
            color: #fff;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 500;
            transition: all 0.25s ease;
        }

        .pagination a:hover {
            transform: scale(1.05);
            background: linear-gradient(90deg, #0056b3, #007bff);
        }

        .pagination a.active {
            background: #3949ab;
        }
    </style>

</head>
<body>
    <h1>Danh sách thiết bị</h1>
    <a href="?page=thietbi&query=them" class="add-btn">➕ Thêm thiết bị</a>

    <table>
        <tr>
            <th>ID</th>
            <th>Tên thiết bị</th>
            <th>Trạng thái</th>
            <th>Phòng</th>
            <th>Loại</th>
            <th>Quản lý</th>
        </tr>
        <?php while ($row = $result->fetch_assoc()): ?>
        <tr>
            <td><?= $row['id_ThietBi'] ?></td>
            <td><?= $row['TenThietBi'] ?></td>
            <td><?= $row['Trangthai'] ?></td>
            <td><?= $row['Tenphong'] ?></td>
            <td><?= $row['TenLoai'] ?></td>
            <td>
                <a class="btn btn-edit" href="?page=thietbi&query=sua&id=<?= $row['id_ThietBi'] ?>">📝 Sửa</a>
                <a class="btn btn-delete" href="?page=thietbi&query=xuly&xuly=xoa&id=<?= $row['id_ThietBi'] ?>" onclick="return confirm('Xác nhận xóa?')">🗑️ Xóa</a>
            </td>
        </tr>
        <?php endwhile; $conn->close(); ?>
    </table>

    <!-- PHÂN TRANG -->
    <div class="pagination">
        <?php for ($i = 1; $i <= $total_pages; $i++): ?>
            <a href="?page=thietbi&page_number=<?= $i ?>" class="<?= ($i == $page) ? 'active' : '' ?>"><?= $i ?></a>
        <?php endfor; ?>
    </div>
</body>
</html>
