<?php
include("config/config.php");
require 'vendor/autoload.php'; 
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$gasValue = isset($_POST['gas']) ? floatval($_POST['gas']) : 0;
$alertFile = __DIR__.'/gas_alert.txt';
$canSendMail = true;

if(file_exists($alertFile)){
  $lastAlert = intval(file_get_contents($alertFile)); 
  if(time() - $lastAlert < 300){ 
    $canSendMail = false; 
  } 
}

if($gasValue > 600 && $canSendMail){
    date_default_timezone_set('Asia/Ho_Chi_Minh');
    $mail = new PHPMailer(true);
    $mail->CharSet = 'UTF-8';
    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = '22004142@st.vlute.edu.vn';
        $mail->Password   = 'rfktstotyctdalip'; // App Password
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;

        $mail->setFrom('22004142@st.vlute.edu.vn', 'Nhà thông minh');
        $mail->addAddress('loiledelta0@gmail.com', 'Chủ nhà');

        $mail->isHTML(true);
        $mail->Subject = "⚠️ Cảnh báo khẩn: Nồng độ khí gas vượt ngưỡng!";
        $mail->Body = "
            <h2 style='color:red;'>🚨 CẢNH BÁO KHẨN CẤP 🚨</h2>
            <p><strong>Thời gian:</strong> " . date('H:i:s d/m/Y') . "</p>
            <p><strong>Giá trị khí gas:</strong> $gasValue ppm</p>
            <p>Vui lòng kiểm tra ngay khu vực bếp!</p>
        ";
        $mail->send();
        file_put_contents($alertFile, time());
        echo "Mail sent";
    } catch(Exception $e){
        echo "Mail error: ".$mail->ErrorInfo;
    }
} else {
    echo "No mail sent";
}
