<?php
session_start();
include("config/config.php");

// --- AJAX trả về dữ liệu cảm biến ---
if (isset($_GET['ajax']) && $_GET['ajax'] == 'true') {
    $data = getSensorData($conn, 3);
    header('Content-Type: application/json');
    echo json_encode($data);
    $conn->close();
    exit;
}

// --- Lấy thông tin tài khoản ---
$username = $_SESSION['dangky'] ?? '';
$loaiTK = 0; 
if ($username != '') {
    $stmt = $conn->prepare("SELECT loaiTK FROM taikhoan WHERE username=?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $stmt->bind_result($loaiTK);
    $stmt->fetch();
    $stmt->close();
}

// --- Lấy trạng thái thiết bị ---
function getTrangThai($conn, $id) {
    $r = $conn->query("SELECT Trangthai FROM thietbi WHERE id_ThietBi=$id");
    return $r ? ($r->fetch_assoc()['Trangthai'] ?? 'N/A') : 'N/A';
}
$Den = getTrangThai($conn,10);
$maylanh = getTrangThai($conn,11);
$quat = getTrangThai($conn,17);

// --- Lấy dữ liệu cảm biến ---
function getSensorData($conn, $phong_id) {
    $sql = "SELECT id_thietbi FROM thietbi WHERE phong_id=$phong_id";
    $result = $conn->query($sql);
    $idThietBis = [];
    if ($result) while($row = $result->fetch_assoc()) $idThietBis[] = $row['id_thietbi'];

    $data = ['NhietDo'=>'N/A','DoAm'=>'N/A','Gas'=>'N/A'];
    if (!empty($idThietBis)) {
        $idList = implode(",", $idThietBis);
        $q = "SELECT loaidulieu,giatri FROM dulieuthuthap 
              WHERE id_thietbi IN ($idList) AND loaidulieu IN ('NhietDo','DoAm','Gas') 
              ORDER BY thoigian DESC";
        $res = $conn->query($q);
        if ($res) while($row=$res->fetch_assoc()) 
            if(isset($data[$row['loaidulieu']]) && $data[$row['loaidulieu']]==='N/A') 
                $data[$row['loaidulieu']]=$row['giatri'];
    }
    return $data;
}

$data = getSensorData($conn, 3);
$gasValue = is_numeric($data['Gas']) ? floatval($data['Gas']) : 0;
$isGasDanger = false;

// --- Chỉ gửi mail cảnh báo một lần khi gas vượt ngưỡng ---
$alertFile = __DIR__.'/gas_alert.txt';
$canSendMail = true;
if(file_exists($alertFile)){
  $lastAlert = intval(file_get_contents($alertFile)); 
  if(time() - $lastAlert < 300){ 
    $canSendMail = false; 
  } 
}

if ($gasValue > 600) {
    $isGasDanger = true;
    if($canSendMail){

      file_put_contents($alertFile, time()); // lưu thời gian gửi mail
    }
} else {
    // reset file để có thể gửi mail lần sau nếu gas > 600
    if(file_exists($alertFile)) unlink($alertFile);
}
$conn->close();
?>



<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <title>Phòng Bếp</title>
  <link rel="stylesheet" href="test.css">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  <script src="https://cdnjs.cloudflare.com/ajax/libs/paho-mqtt/1.0.1/mqttws31.min.js"></script>
  <script src="https://code.jquery.com/jquery-3.6.1.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.2.0"></script>
  <style>
    .gas-warning {
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background-color: rgba(255, 0, 0, 0.85);
      color: white;
      font-size: 24px;
      font-weight: bold;
      padding: 20px 40px;
      border-radius: 10px;
      box-shadow: 0 0 15px red;
      z-index: 9999;
      text-align: center;
    }
  </style>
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
    <a href="index.php"><i class="fas fa-home" title="Home"></i></a>
    <i class="fas fa-cog" title="Cài đặt"></i>
    <a href="index.php?logout=1"><i class="fas fa-sign-out-alt" title="Log out"></i></a>
</div>
</header>

<?php if ($isGasDanger): ?>
  <div id="gas-warning" class="gas-warning">
    ⚠️ Nguy hiểm! Khí gas vượt ngưỡng cho phép!
  </div>
<?php endif; ?>

<h1>Phòng Bếp</h1>
<?php if ($loaiTK == 1): ?>
<div class="btn-wrapper">
  <a href="lichsu/quanli.php" class="btn-quanlydulieu">
    <i class="fas fa-database"></i> Quản lý dữ liệu
  </a>
</div>
<?php endif; ?>
<div class="controls">
  <div class="control-item">
    <label>💡 Đèn:</label>
    <button class="button-den-on">Bật</button>
    <span id="den-status"><?php echo $Den; ?></span>
    <button class="button-den-off">Tắt</button>
  </div>
  <div class="control-item">
    <label>❄️ Máy lạnh:</label>
    <button class="button-maylanh-on">Bật</button>
    <span id="maylanh-status"><?php echo $maylanh; ?></span>
    <button class="button-maylanh-off">Tắt</button>
  </div>
  <div class="control-item">
    <label>🌡 Nhiệt độ:</label>
    <span id="nhietdo"><?php echo $data['NhietDo']; ?>°C</span>
  </div>
  <div class="control-item">
    <label>💨 Quạt:</label>
    <button class="button-quat-on">Bật</button>
    <span id="quat-status"><?php echo $quat; ?></span>
    <button class="button-quat-off">Tắt</button>
  </div>
  <div class="control-item">
    <label>🧪 Cảm biến khí gas:</label>
    <span id="gas-value"><?php echo $gasValue; ?> ppm</span><br>
    <span id="gas-status"><?php echo $isGasDanger ? 'Nguy hiểm' : 'An toàn'; ?></span>
  </div>
  <div class="control-item">
    <label>💧 Độ ẩm:</label>
    <span id="doam"><?php echo $data['DoAm']; ?>%</span>
  </div>
</div>
<div class="chart-container" style="max-width:1160px;margin:40px auto;background:rgba(255,255,255,0.15);padding:20px;border-radius:14px;">
    <h2 style="text-align:center;margin-bottom:15px;">📈 Biểu đồ thời gian thực</h2>
    <canvas id="gasChart" height="100"></canvas>
    <canvas id="tempChart" height="100"></canvas>
    <canvas id="humiChart" height="100" style="margin-top:30px;"></canvas>
</div>
<a href="index.php" class="quaylai">Quay lại</a>

<script>
  const idDen = 10, idMayLanh = 11, idQuat = 17;
  $(document).ready(function(){
    function colorStatus(id, text){
      const el = $("#"+id);
      if(text.toLowerCase().includes("hoạt") || text.toLowerCase().includes("mở")){ el.css("color","lime");} 
      else if(text.toLowerCase().includes("tắt") || text.toLowerCase().includes("đóng")){el.css("color","red");} else {el.css("color","gray");}
    }
    colorStatus("den-status", $("#den-status").text());
    colorStatus("maylanh-status", $("#maylanh-status").text());
    colorStatus("quat-status", $("#quat-status").text());
  });
  // --- MQTT Client ---
  const client = new Paho.MQTT.Client("wss://broker.emqx.io:8084/mqtt", "clientId-"+Math.random());
  client.onConnectionLost = function(resp){console.log("MQTT connection lost:", resp.errorMessage);}

  client.onMessageArrived = function(msg) {
    const payload = msg.payloadString;
    let data = null;
    try {
      data = JSON.parse(payload); 
    } catch(e){
      data = null; 
    }
    if(data && typeof data === "object"){
      console.log("MQTT Received:", data);
      // Cập nhật dữ liệu cảm biến
      if(data.temp!==undefined) $("#nhietdo").text(data.temp+"°C");
      if(data.temp!==undefined) {
        $("#nhietdo").text(data.temp+"°C");
        addDataToChart(tempChart, data.temp);
        }
      if(data.humi!==undefined) {
        $("#doam").text(data.humi+"%");
        addDataToChart(humiChart, data.humi);
      }
      if (data.gas !== undefined) {
        $("#gas-value").text(data.gas + " ppm");
        addDataToChart(gasChart, data.gas);
      if (data.gas > 600) {
          $("#gas-status").text("Nguy hiểm").css("color", "red");
          if (!$("#gas-warning").length) {
            $("body").append('<div id="gas-warning" class="gas-warning">⚠️ Nguy hiểm! Khí gas vượt ngưỡng cho phép!</div>');
          }
          $.post("send_alert.php", { gas: data.gas }, function(response){
            console.log("Send alert response:", response);
          });
        } else {
          $("#gas-status").text("An toàn").css("color", "lime");
          $("#gas-warning").remove();
        }
      }
      if(data.humi!==undefined) $("#doam").text(data.humi+"%");
      } else { console.log("MQTT received:", payload);}
  };
  client.connect({
    onSuccess: function(){
      console.log("MQTT Connected");
      client.subscribe("IOT/PHONGBEP");
    }
  });

  // ==================== BIỂU ĐỒ THỜI GIAN THỰC ==================== //
  const limitLines = {
    tempChart: 40,  // nhiệt độ cảnh báo > 40°C
    humiChart: 80,  // độ ẩm cảnh báo > 80%
    gasChart: 600   // khí gas cảnh báo > 600 ppm
  };
  Chart.register(ChartDataLabels);
  const maxPoints = 20;
  // --- Hàm tạo biểu đồ ---
  function createChart(ctx, label, color, minY, maxY, unit) {
    return new Chart(ctx, {
      type: 'line',
      data: {
        labels: [],
        datasets: [{
          label: label,
          data: [],
          borderColor: color,
          backgroundColor: color + '33',
          tension: 0.3,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          pointHoverBackgroundColor: color,
        }]
      },
      options: {
        responsive: true,
        animation: { duration: 500, easing: 'easeOutQuart' },
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: { labels: { color: '#fff', font: { size: 13 } } },
          datalabels: {
            align: 'top',
            color: '#fff',
            font: { weight: 'bold' },
            formatter: (val) => val + unit
          },
          tooltip: {
            backgroundColor: 'rgba(0,0,0,0.8)',
            callbacks: {
              label: (ctx) => ` ${ctx.dataset.label}: ${ctx.parsed.y}${unit}`,
              footer: (ctx) => `⏱ ${ctx[0].label}`
            }
          }
        },
        scales: {
          x: {
            title: { display: true, text: 'Thời gian', color: '#fff' },
            ticks: { color: '#fff' },
            grid: { color: 'rgba(255,255,255,0.1)' }
          },
          y: {
            title: { display: true, text: label, color: '#fff' },
            min: minY,
            max: maxY,
            ticks: { color: '#fff' },
            grid: { color: 'rgba(255,255,255,0.1)' }
          }
        }
      }
    });
  }
  // --- Tạo 3 biểu đồ ---
  const tempChart = createChart(
    document.getElementById('tempChart').getContext('2d'),
    'Nhiệt độ (°C)',
    '#ff6b6b',
    -40, 100, '°C'
  );
  const humiChart = createChart(
    document.getElementById('humiChart').getContext('2d'),
    'Độ ẩm (%)',
    '#4ecdc4',
    0, 100, '%'
  );
  const gasChart = createChart(
    document.getElementById('gasChart').getContext('2d'),
    'Khí Gas (ppm)',
    '#feca57',
    0, 1000, 'ppm'
  );

  // --- Hàm thêm dữ liệu realtime ---
  function addDataToChart(chart, value) {
    const now = new Date().toLocaleTimeString();
    chart.data.labels.push(now);
    chart.data.datasets[0].data.push(value);

    if (chart.data.labels.length > maxPoints) {
      chart.data.labels.shift();
      chart.data.datasets[0].data.shift();
    }
    chart.update();
  }

  // --- Helper ---
  function updateDeviceStatus(id,trangthai){ $.post("lichsu/xuly/update_status.php",{id_ThietBi:id,Trangthai:trangthai}); }
  function logAction(id,hanhdong){ $.post("lichsu/xuly/log_action.php",{id_thietbi:id,hanhdong:hanhdong}); }

  // --- Đèn ---
    $(".button-den-on").click(()=>{
        const msg = new Paho.MQTT.Message("BATDENPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idDen,"Hoạt Động");
        logAction(idDen,"Bật đèn");
        $("#den-status").text("Hoạt động").css("color","lime"); 
    });
    $(".button-den-off").click(()=>{
        const msg = new Paho.MQTT.Message("TATDENPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idDen,"Tắt");
        logAction(idDen,"Tắt đèn");
        $("#den-status").text("Tắt").css("color","red");
    });
    //--- Quạt ---
    $(".button-quat-on").click(()=>{
        const msg = new Paho.MQTT.Message("BATQUATPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idQuat,"Hoạt Động");
        logAction(idQuat,"Bật quạt");
        $("#quat-status").text("Hoạt động").css("color","lime");
    });
    $(".button-quat-off").click(()=>{
        const msg = new Paho.MQTT.Message("TATQUATPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idQuat,"Tắt");
        logAction(idQuat,"Tắt quạt");
        $("#quat-status").text("Tắt").css("color","red");
    });
    // --- Máy lạnh ---
    $(".button-maylanh-on").click(()=>{
        const msg = new Paho.MQTT.Message("BATMAYLANHPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idMayLanh,"Hoạt Động");
        logAction(idMayLanh,"Bật máy lạnh");
        $("#maylanh-status").text("Hoạt động").css("color","lime");
    });
    $(".button-maylanh-off").click(()=>{
        const msg = new Paho.MQTT.Message("TATMAYLANHPHONGBEP");
        msg.destinationName = "IOT/PHONGBEP";
        client.send(msg);
        updateDeviceStatus(idMayLanh,"Tắt");
        logAction(idMayLanh,"Tắt máy lạnh");
        $("#maylanh-status").text("Tắt").css("color","red");
    });
</script>
</body>
</html>
