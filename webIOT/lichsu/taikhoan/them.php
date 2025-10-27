<?php include("../config/config.php"); ?>
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Thêm tài khoản</title>
    <style>
        body {
            font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
            background-color: #f0f4f8;
            margin: 0;
            padding: 20px;
            color: #333;
        }

        h4 {
            color: #0066cc;
            margin-bottom: 20px;
            font-size: 24px;
        }

        form {
            background: #fff;
            padding: 20px;
            max-width: 500px;
            border-radius: 10px;
            box-shadow: 0 0 15px rgba(0, 102, 204, 0.1);
            margin: auto;
        }

        form label {
            display: block;
            margin-bottom: 6px;
            font-weight: 600;
            color: #0066cc;
        }

        form input[type="text"],
        form input[type="password"],
        form select {
            width: 100%;
            padding: 10px;
            margin-bottom: 16px;
            border: 1px solid #ccc;
            border-radius: 6px;
            outline: none;
            transition: border 0.2s;
        }

        form input[type="submit"] {
            background-color: #007bff;
            color: white;
            padding: 10px 18px;
            border: none;
            border-radius: 6px;
            cursor: pointer;
            font-weight: bold;
            transition: background-color 0.2s;
        }

        form input[type="submit"]:hover {
            background-color: #0056b3;
        }
    </style>
</head>
<body>

<h4>Thêm tài khoản mới</h4>

<form action="" method="POST">
    <label>Tên đăng nhập:</label>
    <input type="text" name="username" required>

    <label>Tên người dùng:</label>
    <input type="text" name="Tennguoidung" required>

    <label>Mật khẩu:</label>
    <input type="password" name="matkhau" required>

    <label>Loại tài khoản:</label>
    <select name="loaiTK">
        <option value="0">Người dùng</option>
        <option value="1">Quản trị</option>
    </select>

    <input type="submit" name="themtaikhoan" value="Thêm tài khoản">
</form>

<?php
if (isset($_POST['themtaikhoan'])) {
    $username = mysqli_real_escape_string($conn, $_POST['username']);
    $Tennguoidung = mysqli_real_escape_string($conn, $_POST['Tennguoidung']);
    $matkhau = md5($_POST['matkhau']);
    $loaiTK = $_POST['loaiTK'];

    // Kiểm tra username đã tồn tại chưa
    $check = mysqli_query($conn, "SELECT * FROM taikhoan WHERE username = '$username'");
    if (mysqli_num_rows($check) > 0) {
        echo "<script>alert('Tên đăng nhập đã tồn tại!');</script>";
    } else {
        $sql_insert = "INSERT INTO taikhoan (username, Tennguoidung, matkhau, loaiTK) 
                       VALUES ('$username', '$Tennguoidung', '$matkhau', '$loaiTK')";
        if (mysqli_query($conn, $sql_insert)) {
            echo "<script>alert('Thêm tài khoản thành công'); window.location.href='?page=taikhoan';</script>";
        } else {
            echo "<script>alert('Thêm tài khoản thất bại');</script>";
        }
    }
}
?>

</body>
</html>
