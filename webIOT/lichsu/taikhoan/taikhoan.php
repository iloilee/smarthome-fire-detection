<?php
include("../config/config.php");

$limit = 10;
$page = isset($_GET['page_number']) ? (int)$_GET['page_number'] : 1;
$start = ($page - 1) * $limit;

// Đếm tổng số tài khoản
$sql_count = "SELECT COUNT(*) AS total FROM taikhoan";
$count_result = mysqli_query($conn, $sql_count);
$row_count = mysqli_fetch_assoc($count_result);
$total_rows = $row_count['total'];
$total_pages = ceil($total_rows / $limit);

// Lấy danh sách tài khoản theo phân trang
$sql_lietke = "SELECT * FROM taikhoan ORDER BY username ASC LIMIT $start, $limit";
$query_lietke = mysqli_query($conn, $sql_lietke);
?>

<style>
    h4 {
        color: #007bff;
        font-size: 33px;
    }

    .table-container {
        background: #fff;
        padding: 20px;
        border-radius: 16px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .table_sanphamlk table {
        width: 100%;
        border-collapse: collapse;
    }

    .table_sanphamlk th {
        background-color: #3949ab;
        color: white;
        padding: 12px;
        text-align: left;
        font-weight: 600;
    }

    .table_sanphamlk td {
        padding: 10px;
        border-bottom: 1px solid #eee;
    }

    .table_sanphamlk tr:nth-child(even) {
        background-color: #f9f9f9;
    }

    .btn-action {
        text-decoration: none;
        padding: 6px 12px;
        margin: 2px;
        border-radius: 6px;
        font-size: 14px;
        color: white;
        background-color: #007bff;
        transition: all 0.2s ease;
    }

    .btn-action:hover {
        background-color: #0056b3;
        transform: scale(1.05);
    }

    .add-btn {
        display: inline-block;
        margin-bottom: 20px;
        padding: 10px 18px;
        background: #007bff;
        color: white;
        border-radius: 8px;
        text-decoration: none;
        font-weight: 500;
        transition: background 0.2s ease;
    }

    .add-btn:hover {
        background: #0056b3;
    }

    .pagination {
        text-align: center;
        margin-top: 25px;
    }

    .pagination a {
        display: inline-block;
        margin: 0 4px;
        padding: 8px 14px;
        background-color: #007bff;
        color: white;
        border-radius: 8px;
        text-decoration: none;
        font-weight: 500;
        transition: background-color 0.2s;
    }

    .pagination a:hover {
        background-color: #0056b3;
    }

    .pagination a.active {
        background-color: #3949ab;
    }
    .table_sanphamlk td .btn-action {
        display: block;        
        width: 80px;           
        text-align: center;     
        margin: 4px auto;       
    }

</style>

<h4>Danh sách tài khoản</h4>

<div class="table-container">
  <a href="?page=taikhoan&query=them" class="add-btn">➕ Thêm Tài Khoản</a>

  <div class="table_sanphamlk">
    <table>
      <tr>
        <th>STT</th>
        <th>Tên đăng nhập</th>
        <th>Tên người dùng</th>
        <th>Mật khẩu</th>
        <th>Loại tài khoản</th>
        <th>Quản lý</th>
      </tr>
      <?php
      $i = $start + 1;
      while ($row = mysqli_fetch_array($query_lietke)) {
          $loai = ($row['loaiTK'] == 1) ? 'Quản trị' : 'Người dùng';
      ?>
      <tr>
          <td><?php echo $i++; ?></td>
          <td><?php echo htmlspecialchars($row['username']); ?></td>
          <td><?php echo htmlspecialchars($row['Tennguoidung']); ?></td>
          <td><?php echo htmlspecialchars($row['matkhau']); ?></td>
          <td><?php echo $loai; ?></td>
          <td>
            <a href="?page=taikhoan&query=sua&xuly=sua&username=<?php echo $row['username']; ?>" class="btn-action">📝 Sửa</a>
            <a href="?page=taikhoan&query=xuly&xuly=xoa&username=<?php echo $row['username']; ?>" onclick="return confirm('Bạn có chắc muốn xóa tài khoản này?')" class="btn-action" style="background:#dc3545;">🗑️ Xoá</a>
          </td>
      </tr>
      <?php } ?>
    </table>
  </div>

  <!-- PHÂN TRANG -->
  <div class="pagination">
      <?php for ($i = 1; $i <= $total_pages; $i++): ?>
          <a href="?page=taikhoan&page_number=<?php echo $i; ?>" class="<?= ($i == $page) ? 'active' : '' ?>"><?php echo $i; ?></a>
      <?php endfor; ?>
  </div>
</div>
