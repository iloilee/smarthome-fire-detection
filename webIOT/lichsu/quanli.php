<?php
$page = $_GET['page'] ?? 'den';
$pages = ['den', 'maylanh', 'nhietdo', 'doam', 'keypad', 'khigas', 'map', 'taikhoan', 'thietbi'];

if (!in_array($page, $pages)) {
    $page = 'den';
}
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Smart Home Dashboard</title>
  <style>
    * {
      box-sizing: border-box;
      font-family: "Poppins", sans-serif;
      margin: 0;
      padding: 0;
    }

    body {
      display: flex;
      height: 100vh;
      background: linear-gradient(135deg, #283e51, #485563);
      color: #fff;
    }

    /* Sidebar */
    .sidebar {
      width: 270px;
      background: rgba(255, 255, 255, 0.05);
      backdrop-filter: blur(10px);
      border-right: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.2);
    }

    .sidebar h2 {
      text-align: center;
      padding: 20px;
      margin: 0;
      font-size: 22px;
      font-weight: 600;
      letter-spacing: 1px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .sidebar ul {
      list-style: none;
      flex-grow: 1;
      margin: 0;
      padding: 0;
    }

    .sidebar ul li a {
      display: block;
      padding: 14px 25px;
      color: #d0d8e2;
      text-decoration: none;
      transition: 0.3s;
      border-left: 4px solid transparent;
    }

    .sidebar ul li a:hover,
    .sidebar ul li a.active {
      background: rgba(255, 255, 255, 0.1);
      color: #fff;
      border-left: 4px solid #007bff;
    }

    /* Main content */
    .main {
      flex: 1;
      background: #ffffff;
      color: #333;
      border-top-left-radius: 20px;
      border-bottom-left-radius: 20px;
      margin: 20px;
      padding: 25px 35px;
      box-shadow: 0 5px 20px rgba(0, 0, 0, 0.25);
      overflow-y: auto;
      position: relative;
    }
    

    /* Back button */
    .back-btn {
      position: absolute;
      top: 20px;
      right: 30px;
      background: linear-gradient(90deg, #007bff, #0056b3);
      color: #fff;
      padding: 10px 18px;
      border-radius: 10px;
      font-weight: 600;
      text-decoration: none;
      transition: 0.3s;
      box-shadow: 0 3px 10px rgba(0, 91, 187, 0.3);
    }

    .back-btn:hover {
      background: linear-gradient(90deg, #0056b3, #003c7a);
      box-shadow: 0 6px 15px rgba(0, 60, 122, 0.4);
    }

  </style>
</head>
<body>

  <div class="sidebar">
    <h2>Smart Home</h2>
    <ul>
      <li><a href="?page=map" class="<?= $page == 'map' ? 'active' : '' ?>">Bản đồ</a></li>
      <li><a href="?page=taikhoan" class="<?= $page == 'taikhoan' ? 'active' : '' ?>">QL Người dùng</a></li>
      <li><a href="?page=thietbi" class="<?= $page == 'thietbi' ? 'active' : '' ?>">QL Thiết bị</a></li>
      <li><a href="?page=den" class="<?= $page == 'den' ? 'active' : '' ?>">Đèn</a></li>
      <li><a href="?page=maylanh" class="<?= $page == 'maylanh' ? 'active' : '' ?>">Máy lạnh</a></li>
      <li><a href="?page=nhietdo" class="<?= $page == 'nhietdo' ? 'active' : '' ?>">Nhiệt độ</a></li>
      <li><a href="?page=doam" class="<?= $page == 'doam' ? 'active' : '' ?>">Độ ẩm</a></li>
      <li><a href="?page=keypad" class="<?= $page == 'keypad' ? 'active' : '' ?>">Keypad</a></li>
      <li><a href="?page=khigas" class="<?= $page == 'khigas' ? 'active' : '' ?>">Khí gas</a></li>
    </ul>
  </div>

  <div class="main">
    <a href="/webIOT/index.php" class="back-btn">← Quay lại</a>

    <?php
    if (!empty($page)) {
        if (!empty($_GET['query'])) {
            $subpage = $_GET['query'];
            $filepath = "$page/$subpage.php";
        } else {
            $filepath = "$page/$page.php";
        }

        if (file_exists($filepath)) {
            include $filepath;
        } else {
            echo "<p style='color:red;'>Không tìm thấy trang: $filepath</p>";
        }
    }
    ?>
  </div>

</body>
</html>
