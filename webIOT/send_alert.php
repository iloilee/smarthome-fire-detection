<?php
include("config/config.php");
$mailConfig = require __DIR__ . '/config/mail_config.php';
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
    if (empty($mailConfig['username']) || empty($mailConfig['app_password']) || empty($mailConfig['to_email'])) {
        echo "Chưa cấu hình Gmail SMTP trong webIOT/config/mail_config.php";
        exit;
    }

    date_default_timezone_set('Asia/Ho_Chi_Minh');
    $mail = new PHPMailer(true);
    $mail->CharSet = 'UTF-8';
    try {
        $mail->isSMTP();
        $mail->Host       = $mailConfig['smtp_host'];
        $mail->SMTPAuth   = true;
        $mail->Username   = $mailConfig['username'];
        $mail->Password   = $mailConfig['app_password'];
        $mail->SMTPSecure = $mailConfig['smtp_secure'];
        $mail->Port       = $mailConfig['smtp_port'];

        $mail->setFrom($mailConfig['username'], $mailConfig['from_name']);
        $mail->addAddress($mailConfig['to_email'], $mailConfig['to_name']);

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
