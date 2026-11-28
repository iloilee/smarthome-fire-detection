<?php
$mailConfig = require __DIR__ . '/config/mail_config.php';
require 'vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Hàm gửi mail test
function testSendMail($gasValue, $mailConfig) {
    if (empty($mailConfig['username']) || empty($mailConfig['app_password']) || empty($mailConfig['to_email'])) {
        echo "⚠️ Chưa cấu hình Gmail SMTP trong webIOT/config/mail_config.php";
        return;
    }

    $mail = new PHPMailer(true);
    $mail->CharSet = 'UTF-8';
    try {
        $mail->SMTPDebug = 2; // bật debug để xem lỗi gửi mail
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
        $mail->Subject = "⚠️ TEST Cảnh báo khí gas";
        $mail->Body = "
            <h2 style='color:red;'>🚨 TEST MAIL</h2>
            <p>Giá trị khí gas: $gasValue ppm</p>
        ";

        $mail->send();
        echo '✅ Mail test đã gửi thành công!';
    } catch (Exception $e) {
        echo "❌ Lỗi gửi mail: {$mail->ErrorInfo}";
    }
}

// Gọi hàm test với giá trị gas giả lập
testSendMail(1000, $mailConfig);
