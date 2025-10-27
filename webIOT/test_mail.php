<?php
require 'vendor/autoload.php';
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Hàm gửi mail test
function testSendMail($gasValue) {
    $mail = new PHPMailer(true);
    $mail->CharSet = 'UTF-8';
    try {
        $mail->SMTPDebug = 2; // bật debug để xem lỗi gửi mail
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com';
        $mail->SMTPAuth   = true;
        $mail->Username   = '22004142@st.vlute.edu.vn'; // email của bạn
        $mail->Password   = 'rfktstotyctdalip';          // App Password
        $mail->SMTPSecure = 'tls';
        $mail->Port       = 587;

        $mail->setFrom('22004142@st.vlute.edu.vn', 'Nhà thông minh');
        $mail->addAddress('loiledelta0@gmail.com', 'Chủ nhà');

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
testSendMail(1000);
