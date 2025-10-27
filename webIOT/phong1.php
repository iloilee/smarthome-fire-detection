<?php
include("config/config.php");
session_start();
// --- AJAX trả về dữ liệu cảm biến ---
if (isset($_GET['ajax']) && $_GET['ajax'] == 'true') {
    $data = getSensorData($conn, 1);
    header('Content-Type: application/json');
    echo json_encode($data);
    $conn->close();
    exit;
}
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
function getTrangThai($conn, $id) {
    $r = $conn->query("SELECT Trangthai FROM thietbi WHERE id_ThietBi=$id");
    return $r ? ($r->fetch_assoc()['Trangthai'] ?? 'N/A') : 'N/A';
}
$Den = getTrangThai($conn,6);
$maylanh = getTrangThai($conn,3);
$quat = getTrangThai($conn,13);
$remcua = getTrangThai($conn,14);

function getSensorData($conn, $phong_id) {
    $sql = "SELECT id_thietbi FROM thietbi WHERE phong_id=$phong_id";
    $result = $conn->query($sql);
    $idThietBis = [];
    if ($result) while($row = $result->fetch_assoc()) $idThietBis[] = $row['id_thietbi'];

    $data = ['NhietDo'=>'N/A','DoAm'=>'N/A','Gas'=>'N/A'];
    if (!empty($idThietBis)) {
        $idList = implode(",", $idThietBis);
        $q = "SELECT loaidulieu,giatri FROM dulieuthuthap WHERE id_thietbi IN ($idList) AND loaidulieu IN ('NhietDo','DoAm','Gas') ORDER BY thoigian DESC";
        $res = $conn->query($q);
        if ($res) while($row=$res->fetch_assoc()) if(isset($data[$row['loaidulieu']]) && $data[$row['loaidulieu']]==='N/A') $data[$row['loaidulieu']]=$row['giatri'];
    }
    return $data;
}

$motionStatus = "Không xác định";
if(file_exists("motion_status.txt")) {
    $m = trim(file_get_contents("motion_status.txt"));
    if($m==="CoNguoi") $motionStatus="Phát hiện chuyển động: Có người!";
    elseif($m==="KoCo") $motionStatus="Không phát hiện chuyển động!";
}
$data = getSensorData($conn, 1);
$conn->close();
?>

<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Phòng Khách</title>
    <link rel="stylesheet" href="test.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/paho-mqtt/1.0.1/mqttws31.min.js"></script>
    <script src="https://code.jquery.com/jquery-3.6.1.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/chartjs-plugin-datalabels@2.2.0"></script>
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
<h1>Phòng Khách</h1>
<?php if($loaiTK==1): ?>
<div class="btn-wrapper">
    <a href="lichsu/quanli.php" class="btn-quanlydulieu">
        <i class="fas fa-database"></i> Quản lý dữ liệu
    </a>
    <button id="toggle-mode" class="mode-btn">Thủ Công</button>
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
        <label>💨 Quạt:</label>
        <button class="button-quat-on">Bật</button>
        <span id="quat-status"><?php echo $quat; ?></span>
        <button class="button-quat-off">Tắt</button>
    </div>
    <div class="control-item">
        <label>🌡 Nhiệt độ:</label>
        <span id="nhietdo"><?php echo $data['NhietDo'];?>°C</span>
    </div>
    <div class="control-item">
        <label>❄️ Máy lạnh:</label>
        <button class="button-maylanh-on">Bật</button>
        <span id="maylanh-status"><?php echo $maylanh; ?></span>
        <button class="button-maylanh-off">Tắt</button>
    </div>
    <div class="control-item">
        <label>🪟 Rèm cửa:</label>
        <button class="button-remcua-on">Mở</button>
        <span id="remcua-status"><?php echo $remcua; ?></span>
        <button class="button-remcua-off">Đóng</button>
    </div>
    <div class="control-item">
        <label>💧 Độ ẩm:</label>
        <span id="doam"><?php echo $data['DoAm'];?>%</span>
    </div>
    <div class="control-item">
        <label>🔢 Keypad mở cửa:</label>
        <input type="password" placeholder="Nhập mã" id="doorCode">
        <button class="button-door">Mở cửa</button><br>
        <span id="door-status"></span>
    </div>
    <div class="control-item">
        <label>👤 Phát hiện chuyển động:</label>
        <span id="motion-status"><?php echo $motionStatus;?></span>
    </div>
    
</div>
<div class="chart-container" style="max-width:1160px;margin:40px auto;background:rgba(255,255,255,0.15);padding:20px;border-radius:14px;">
    <h2 style="text-align:center;margin-bottom:15px;">📈 Biểu đồ thời gian thực</h2>
    <canvas id="tempChart" height="100"></canvas>
    <canvas id="humiChart" height="100" style="margin-top:30px;"></canvas>
    </div>
<a href="index.php" class="quaylai">Quay lại</a>

<script>
    const idDen = 6, idMayLanh = 3, idCua = 4, idQuat = 13, idRemCua = 14;
    $(document).ready(function(){
        function colorStatus(id, text){
            const el = $("#"+id);
            if(text.toLowerCase().includes("hoạt") || text.toLowerCase().includes("mở")){ el.css("color","lime");} 
            else if(text.toLowerCase().includes("tắt") || text.toLowerCase().includes("đóng")){el.css("color","red");} else {el.css("color","gray");}
        }
        colorStatus("den-status", $("#den-status").text());
        colorStatus("quat-status", $("#quat-status").text());
        colorStatus("maylanh-status", $("#maylanh-status").text());
        colorStatus("remcua-status", $("#remcua-status").text());
    });
    // --- MQTT Client ---
    const client = new Paho.MQTT.Client("wss://broker.emqx.io:8084/mqtt", "clientId-"+Math.random());
    client.onConnectionLost = function(resp){console.log("MQTT connection lost:", resp.errorMessage);}

    // --- Phân biệt payload JSON và lệnh ---
    client.onMessageArrived = function(msg){
        const payload = msg.payloadString;
        let data = null;
        try {
            data = JSON.parse(payload); 
        } catch(e){
            data = null; 
        }
        if(data && typeof data === "object"){
            console.log("MQTT received:", data);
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
            if(data.humi!==undefined) $("#doam").text(data.humi+"%");
            if(data.pir!==undefined){
                let st="Không xác định";
                if(data.pir==="CoNguoi") st="Phát hiện chuyển động: Có người!";
                else if(data.pir==="KoCo") st="Không phát hiện chuyển động!";
                $("#motion-status").text(st);
            }
            if(data.status!==undefined) $("#motion-status").text(data.status);
        } else {
            console.log("MQTT received:", payload);
        }

        // ---  CHẾ ĐỘ TỰ ĐỘNG ---
        if(cheDoTuDong && data && typeof data === "object"){
            if(data.temp !== undefined){
                if(data.temp > 35){
                    const msg = new Paho.MQTT.Message("BATQUATPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#quat-status").text("Hoạt động").css("color","lime");
                    updateDeviceStatus(idQuat,"Hoạt Động");
                } else if(data.temp < 28){
                    const msg = new Paho.MQTT.Message("TATQUATPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#quat-status").text("Tắt").css("color","red");
                    updateDeviceStatus(idQuat,"Tắt");
                }
            }
            if(data.pir !== undefined){
                if(data.pir === "CoNguoi"){
                    const msg = new Paho.MQTT.Message("BATDENPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#den-status").text("Hoạt động").css("color","lime");
                    updateDeviceStatus(idDen,"Hoạt Động");
                } else if(data.pir === "KoCo"){
                    const msg = new Paho.MQTT.Message("TATDENPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#den-status").text("Tắt").css("color","red");
                    updateDeviceStatus(idDen,"Tắt");
                }
            }
            if(cheDoTuDong && data.ldr !== undefined){ 
                if(data.ldr < 200){ 
                    const msg = new Paho.MQTT.Message("MOREMPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#remcua-status").text("Mở").css("color","lime");
                    updateDeviceStatus(idRemCua,"Mở");
                } else { 
                    const msg = new Paho.MQTT.Message("DONGREMPHONGKHACH");
                    msg.destinationName = "IOT/PHONGKHACH";
                    client.send(msg);
                    $("#remcua-status").text("Đóng").css("color","red");
                    updateDeviceStatus(idRemCua,"Đóng");
                }
            }
        }
    }
    client.connect({
        onSuccess: function(){
            console.log("MQTT Connected");
            client.subscribe("IOT/PHONGKHACH");
        }
    });
    // ==================== BIỂU ĐỒ THỜI GIAN THỰC ==================== //
    const limitLines = {
    tempChart: 40,  // nhiệt độ cảnh báo > 40°C
    humiChart: 80   // độ ẩm cảnh báo > 80%
    };
    Chart.register(ChartDataLabels);
    const maxPoints = 20;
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

    // --- Tạo biểu đồ ---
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

    // --- Thêm dữ liệu ---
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

    let cheDoTuDong = false;
    // --- Chuyển đổi chế độ thủ công tự động ---
    $("#toggle-mode").click(function(){
        cheDoTuDong = !cheDoTuDong;
        if(cheDoTuDong){
            $(this).addClass("auto").text("Tự Động");
            alert("Đã chuyển sang chế độ TỰ ĐỘNG.");
            const msg = new Paho.MQTT.Message("AutoMode_ON");
            msg.destinationName = "IOT/PHONGKHACH";
            client.send(msg);
        } else {
            $(this).removeClass("auto").text("Thủ Công");
            alert("Đã chuyển sang chế độ THỦ CÔNG.");
            const msg = new Paho.MQTT.Message("AutoMode_OFF");
            msg.destinationName = "IOT/PHONGKHACH";
            client.send(msg);
        }
    });
    function checkAutoMode(){
        if(cheDoTuDong){
            alert("⚠️ Vui lòng chuyển sang chế độ Thủ công để điều khiển!");
            return true;
        }
        return false;
    }

    // --- Đèn ---
    $(".button-den-on").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("BATDENPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idDen,"Hoạt Động");
        logAction(idDen,"Bật đèn");
        $("#den-status").text("Hoạt động").css("color","lime"); 
    });
    $(".button-den-off").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("TATDENPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idDen,"Tắt");
        logAction(idDen,"Tắt đèn");
        $("#den-status").text("Tắt").css("color","red");
    });
    //--- Quạt ---
    $(".button-quat-on").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("BATQUATPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idQuat,"Hoạt Động");
        logAction(idQuat,"Bật quạt");
        $("#quat-status").text("Hoạt động").css("color","lime");
    });
    $(".button-quat-off").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("TATQUATPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idQuat,"Tắt");
        logAction(idQuat,"Tắt quạt");
        $("#quat-status").text("Tắt").css("color","red");
    });
    // --- Máy lạnh ---
    $(".button-maylanh-on").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("BATMAYLANHPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idMayLanh,"Hoạt Động");
        logAction(idMayLanh,"Bật máy lạnh");
        $("#maylanh-status").text("Hoạt động").css("color","lime");
    });
    $(".button-maylanh-off").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("TATMAYLANHPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idMayLanh,"Tắt");
        logAction(idMayLanh,"Tắt máy lạnh");
        $("#maylanh-status").text("Tắt").css("color","red");
    });
    // --- Cửa ---
    $(".button-door").click(()=>{
        const pwd=$("#doorCode").val().trim();
        if(!pwd) return $("#door-status").text("Vui lòng nhập mật khẩu");
        $.post("lichsu/xuly/cua.php",{password:pwd,phong_id:1},function(res){
            if(res.success){
                $("#door-status").text("Mở cửa thành công");
                const msg = new Paho.MQTT.Message("MOCUAPHONGKHACH");
                msg.destinationName = "IOT/PHONGKHACH";
                client.send(msg);
                logAction(idCua,"Mở cửa");
            } else {
                $("#door-status").text("Mật khẩu không đúng");
            }
        },"json");
    });
    //--- Rèm cửa ---
    $(".button-remcua-on").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("MOREMPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idRemCua,"Mở");
        logAction(idRemCua,"Mở rèm cửa");
        $("#remcua-status").text("Mở").css("color","lime");
    });
    $(".button-remcua-off").click(()=>{
        if(checkAutoMode()) return;
        const msg = new Paho.MQTT.Message("DONGREMPHONGKHACH");
        msg.destinationName = "IOT/PHONGKHACH";
        client.send(msg);
        updateDeviceStatus(idRemCua,"Đóng");
        logAction(idRemCua,"Đóng rèm cửa");
        $("#remcua-status").text("Đóng").css("color","red");
    });
</script>
</body>
</html>