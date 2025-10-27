<?php
session_start();
include('config/config.php');

if (isset($_POST['dangnhap'])) {
    $username = $_POST['username'];
    $password = md5($_POST['password']);

    $sql = "SELECT * FROM taikhoan WHERE username = '$username' AND matkhau = '$password' LIMIT 1";
    $result = mysqli_query($conn, $sql);
    $count = mysqli_num_rows($result);

    if ($count > 0) {
        $row = mysqli_fetch_array($result);
        $_SESSION['dangky'] = $row['username'];
        header("Location:index.php");
        exit();
    } else {
        echo '<script>alert("Tên đăng nhập hoặc mật khẩu không đúng!");</script>';
    }
}

if (isset($_POST['dangky'])) {
    $username = $_POST['username'];
    $password = md5($_POST['password']);
    $ten = $_POST['tennguoidung'];

    $check_sql = "SELECT * FROM taikhoan WHERE username = '$username'";
    $check_result = mysqli_query($conn, $check_sql);

    if (mysqli_num_rows($check_result) > 0) {
        echo '<script>alert("Tên đăng nhập đã tồn tại!");</script>';
    } else {
        $insert_sql = "INSERT INTO taikhoan (username, matkhau, loaitk, tennguoidung)
                       VALUES ('$username', '$password', 0, '$ten')";
        if (mysqli_query($conn, $insert_sql)) {
            echo '<script>alert("Đăng ký thành công! Vui lòng đăng nhập.");</script>';
        } else {
            echo '<script>alert("Đăng ký thất bại. Vui lòng thử lại.");</script>';
        }
    }
}
?>

<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Đăng nhập / Đăng ký</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <style>
    * {
      box-sizing: border-box;
      font-family: "Poppins", sans-serif;
      margin: 0;
      padding: 0;
    }

    body, html {
      height: 100%;
      background: linear-gradient(135deg, #283e51, #485563);
      display: flex;
      justify-content: center;
      align-items: center;
      color: #fff;
    }

    .container {
      width: 900px;
      height: 550px;
      display: flex;
      overflow: hidden;
      border-radius: 25px;
      background: #f9fbfd;
      box-shadow: 0 15px 40px rgba(0, 0, 0, 0.3);
      transition: all 0.6s ease;
    }
    .register-active.container { flex-direction: row-reverse; }

    .form-container {
      width: 50%;
      padding: 50px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      background: #ffffff;
      transition: all 0.5s ease;
    }
    .form-container h2 {
      font-size: 32px;
      font-weight: 700;
      color: #283e51;
      margin-bottom: 25px;
      text-align: center;
    }

    .form-container input {
      width: 90%;
      padding: 15px 18px;
      margin: 12px auto;
      border-radius: 10px;
      border: 1.5px solid #ccc;
      background: #f4f7fb;
      font-size: 16px;
      color: #333;
      display: block;
      transition: all 0.3s ease;
    }
    .form-container input:focus {
      border-color: #283e51;
      box-shadow: 0 0 8px rgba(40, 62, 81, 0.3);
    }

    .form-container .forgot {
      text-align: left;
      margin: -5px 0 15px 35px;
    }
    .form-container .forgot a {
      color: #0056b3;
      text-decoration: none;
      font-size: 14px;
      transition: color 0.3s;
    }
    .form-container .forgot a:hover { color: #003c7a; text-decoration: underline; }

    .form-container button {
    background: linear-gradient(90deg, #007bff, #0056b3);
    border: none;
    padding: 14px 35px; 
    border-radius: 10px;
    color: #fff;
    font-size: 17px;
    font-weight: 600;
    cursor: pointer;
    transition: 0.3s;
    display: block;
    margin: 10px auto 0 auto; 
    box-shadow: 0 4px 12px rgba(0, 91, 187, 0.3);
    }

    .form-c {
      background: linear-gradient(90deg, #007bff, #0056b3);
      border: none;
      padding: 14px;
      border-radius: 10px;
      color: #fff;
      font-size: 17px;
      font-weight: 600;
      cursor: pointer;
      transition: 0.3s;
      width: 90%;
      margin: 0 auto;

    }
    .form-container button:hover {
      background: linear-gradient(90deg, #0056b3, #003c7a);
      box-shadow: 0 6px 18px rgba(0, 60, 122, 0.4);
    }

    .image-container {
      width: 50%;
      background: url("https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=800&q=80") center/cover no-repeat;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      color: #fff;
      text-align: center;
      position: relative;
    }
    .image-container::after {
      content: "";
      position: absolute;
      top: 0; left: 0;
      width: 100%; height: 100%;
      background: rgba(40, 62, 81, 0.6);
    }
    .image-container h3, .image-container button {
      position: relative;
      z-index: 2;
    }
    .image-container h3 {
      font-size: 26px;
      margin-bottom: 25px;
    }
    .image-container button {
      background: transparent;
      border: 2px solid #fff;
      color: #fff;
      padding: 12px 35px;
      font-size: 16px;
      font-weight: 600;
      border-radius: 25px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .image-container button:hover {
      background: #fff;
      color: #283e51;
    }

    .register-form { opacity: 0; position: absolute; pointer-events: none; }
    .login-form { opacity: 1; position: relative; pointer-events: all; }
    .register-active .login-form { opacity: 0; pointer-events: none; position: absolute; }
    .register-active .register-form { opacity: 1; pointer-events: all; position: relative; }

    /* Modal quên mật khẩu */
    .modal {
      display: none;
      position: fixed;
      z-index: 10;
      left: 0; top: 0;
      width: 100%; height: 100%;
      background: rgba(0, 0, 0, 0.6);
      justify-content: center;
      align-items: center;
    }
    .modal-content {
      background: #fff;
      color: #333;
      padding: 30px 40px;
      border-radius: 12px;
      width: 350px;
      text-align: center;
      position: relative;
      box-shadow: 0 0 15px rgba(0, 0, 0, 0.2);
    }
    .modal-content h4 { margin-bottom: 15px; color: #283e51; }
    .modal-content input {
      width: 100%;
      padding: 12px;
      margin-bottom: 20px;
      border-radius: 8px;
      border: 1px solid #ccc;
    }
    .modal-content button {
      width: 100%;
      background: #007bff;
      color: #fff;
      border: none;
      padding: 12px;
      border-radius: 8px;
      cursor: pointer;
    }
    .modal-content button:hover { background: #0056b3; }
    .modal-content .close {
      position: absolute;
      top: 15px;
      right: 20px;
      font-size: 22px;
      color: #333;
      cursor: pointer;
    }

    @media (max-width: 768px) {
      .container { flex-direction: column; width: 95%; height: auto; }
      .form-container, .image-container { width: 100%; height: auto; }
    }
  </style>
</head>
<body>

<div class="container" id="formWrapper">
  <!-- Đăng nhập -->
  <div class="form-container login-form">
    <form method="POST">
      <h2>Đăng nhập</h2>
      <input type="text" name="username" placeholder="Tên đăng nhập..." required>
      <input type="password" name="password" placeholder="Mật khẩu..." required>
      <div class="forgot">
        <a href="#" id="forgotLink">Quên mật khẩu?</a>
      </div>
      <button type="submit" name="dangnhap">Đăng nhập</button>
    </form>
  </div>

  <!-- Đăng ký -->
  <div class="form-container register-form">
    <form method="POST">
      <h2>Đăng ký</h2>
      <input type="text" name="tennguoidung" placeholder="Tên người dùng..." required>
      <input type="text" name="username" placeholder="Tên đăng nhập..." required>
      <input type="password" name="password" placeholder="Mật khẩu..." required>
      <button type="submit" name="dangky">Đăng ký</button>
    </form>
  </div>

  <!-- Ảnh nền -->
  <div class="image-container">
    <h3 id="toggleText">Bạn chưa có tài khoản?</h3>
    <button id="toggleBtn">Đăng ký</button>
  </div>
</div>

<!-- Modal quên mật khẩu -->
<div class="modal" id="forgotModal">
  <div class="modal-content">
    <span class="close" id="closeModal">&times;</span>
    <h4>Khôi phục mật khẩu</h4>
    <p>Nhập email hoặc tên đăng nhập của bạn để nhận hướng dẫn đặt lại mật khẩu.</p>
    <input type="text" placeholder="Email hoặc tên đăng nhập..." id="recoverInput">
    <button type="button" onclick="recover()">Gửi yêu cầu</button>
  </div>
</div>

<script>
  const wrapper = document.querySelector(".container");
  const toggleBtn = document.getElementById("toggleBtn");
  const toggleText = document.getElementById("toggleText");

  toggleBtn.addEventListener("click", () => {
    wrapper.classList.toggle("register-active");
    if (wrapper.classList.contains("register-active")) {
      toggleText.textContent = "Bạn đã có tài khoản?";
      toggleBtn.textContent = "Đăng nhập";
    } else {
      toggleText.textContent = "Bạn chưa có tài khoản?";
      toggleBtn.textContent = "Đăng ký";
    }
  });

  // Modal forgot password
  const forgotLink = document.getElementById("forgotLink");
  const forgotModal = document.getElementById("forgotModal");
  const closeModal = document.getElementById("closeModal");

  forgotLink.addEventListener("click", (e) => {
    e.preventDefault();
    forgotModal.style.display = "flex";
  });
  closeModal.addEventListener("click", () => (forgotModal.style.display = "none"));
  window.onclick = (e) => { if (e.target == forgotModal) forgotModal.style.display = "none"; };

  function recover() {
    const input = document.getElementById("recoverInput").value.trim();
    if (input === "") {
      alert("Vui lòng nhập email hoặc tên đăng nhập!");
    } else {
      alert("Nếu thông tin hợp lệ, hướng dẫn khôi phục mật khẩu sẽ được gửi qua email.");
      forgotModal.style.display = "none";
    }
  }
</script>

</body>
</html>
