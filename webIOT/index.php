<?php
session_start();
if (!isset($_SESSION['dangky'])) {
    header("Location: dangnhap.php");
    exit();
}
if (isset($_GET['logout'])) {
    session_unset();
    session_destroy();
    header("Location: dangnhap.php");
    exit();
}
$username = $_SESSION['dangky'];
?>

<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Smart Home</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <style>
    @import url("https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap");
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
      font-family: "Poppins", sans-serif;
    }
    body {
      height: 100vh;
      background: linear-gradient(135deg, #283e51, #485563);
      color: #fff;
      display: flex;
      flex-direction: column;
    }
    .top-header {
      width: 100%;
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 18px 40px;
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
    .left-header {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .left-header h2 {
      font-weight: 600;
      font-size: 20px;
    }
    .left-header p {
      font-size: 14px;
      color: #b5c7d3;
    }
    .right-header i {
      margin-left: 20px;
      font-size: 22px;
      color: #e2e2e2;
      cursor: pointer;
      transition: 0.3s;
    }
    .right-header i:hover {
      color: #00aaff;
    }
    .datetime-display {
      font-size: 18px;
      margin-top: 20px;
      text-align: center;
      color: #dfe9f3;
    }
    .main-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      margin-top: 40px;
    }
    .main-content h1 {
      font-size: 36px;
      margin: 20px 0;
      font-weight: 600;
    }
    .room-buttons {
      display: flex;
      gap: 25px;
      flex-wrap: wrap;
      justify-content: center;
      margin-top: 25px;
    }
    .room-btn {
      background: #007bff;
      color: #fff;
      text-decoration: none;
      padding: 14px 36px;
      border-radius: 12px;
      font-weight: 500;
      font-size: 18px;
      box-shadow: 0 4px 10px rgba(0, 123, 255, 0.3);
      transition: all 0.3s ease;
    }
    .room-btn:hover {
      background: #0056b3;
      box-shadow: 0 6px 16px rgba(0, 123, 255, 0.5);
      transform: translateY(-3px);
    }
    .room-btn:hover {
      transform: translateY(-6px) scale(1.05);
    }
    .footer {
      text-align: center;
      font-size: 14px;
      color: #94a3b8;
      padding: 15px 0;
      margin-top: auto; /* đẩy footer xuống cuối */
      background: rgba(255, 255, 255, 0.05);
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
  </style>
  <script defer src="clock.js"></script>
</head>
<body>
  <header class="top-header">
    <div class="left-header">
      <i class="fas fa-user-circle fa-2x"></i>
      <div>
        <h2>Hi, <?php echo htmlspecialchars($username); ?></h2>
        <p>Welcome, Home!</p>
      </div>
    </div>
    <div class="right-header">
      <i class="fas fa-home" title="Trang chủ"></i>
      <i class="fas fa-cog" title="Cài đặt"></i>
      <a href="index.php?logout=1"><i class="fas fa-sign-out-alt" title="Đăng xuất"></i></a>
    </div>
  </header>
  <main class="main-content">
    <div id="datetime" class="datetime-display"></div>
    <h1>🏠 Chọn Phòng</h1>
    <div class="room-buttons">
      <a href="phong1.php" class="room-btn"><i class="fa-solid fa-couch"></i> Phòng Khách</a>
      <a href="phong2.php" class="room-btn"><i class="fa-solid fa-bed"></i>  Phòng Ngủ</a>
      <a href="phong3.php" class="room-btn"><i class="fa-solid fa-utensils"></i> Phòng Bếp</a>
    </div>
  </main>
  <footer class="footer">
    © 2025 - Hệ thống IoT của bạn
  </footer>
</body>
</html>
