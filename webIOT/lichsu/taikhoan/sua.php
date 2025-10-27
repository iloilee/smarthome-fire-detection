<?php
include("../config/config.php");
$username = $_GET['username'];

$sql = "SELECT * FROM taikhoan WHERE username='$username'";
$query = mysqli_query($conn, $sql);
$row = mysqli_fetch_array($query);
?>
<style>
  
    body {
            font-family: Arial;
            background: #f0f8ff;
            padding: 30px;
        }

        .form-container {
            background: white;
            padding: 20px;
            width: 400px;
            margin: auto;
            border-radius: 10px;
            box-shadow: 0 0 10px #ccc;
        }

        h2 {
            color: #0288d1;
            margin-bottom: 20px;
        }

        label {
            display: block;
            margin-top: 10px;
        }

        input[type="text"],
        input[type="number"] {
            width: 100%;
            padding: 8px;
        }

        input[type="submit"] {
            background-color: #0288d1;
            color: white;
            border: none;
            padding: 10px;
            margin-top: 15px;
            border-radius: 6px;
            cursor: pointer;
        }

        input[type="submit"]:hover {
            background-color: #0277bd;
        }
        select { width: 100%; padding: 8px; margin-top: 5px; }

        .notice {
            margin-top: 10px;
            color: green;
        }
</style>


<div class="form-container">
<h4>Sửa tài khoản</h4>
<form method="POST" action="quanli.php?page=taikhoan&query=xuly">
  <label>Tên đăng nhập:</label><br>
  <input type="text" value="<?php echo $row['username']; ?>" disabled><br><br>
  <input type="hidden" name="username" value="<?php echo $row['username']; ?>">

  <label>Tên người dùng:</label><br>
  <input type="text" name="tennguoidung" value="<?php echo $row['Tennguoidung']; ?>"><br><br>

  <label>Mật khẩu mới (để trống nếu không thay đổi):</label><br>
  <input type="text" name="matkhau"><br><br>

  <label>Loại tài khoản:</label><br>
  <select name="loaiTK">
    <option value="0" <?php if ($row['loaiTK'] == 0) echo "selected"; ?>>Người dùng</option>
    <option value="1" <?php if ($row['loaiTK'] == 1) echo "selected"; ?>>Quản trị</option>
  </select><br><br>

  <input type="submit" name="capnhat" value="Cập nhật">
</form>
</div>
