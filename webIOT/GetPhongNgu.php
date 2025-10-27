<?php
include("config/config.php");
$temp = isset($_GET['temp']) ? floatval($_GET['temp']) : null;
$humi = isset($_GET['humi']) ? floatval($_GET['humi']) : null;

function insertData($conn, $id_thietbi, $loaidulieu, $giatri) {
    $stmt = $conn->prepare("INSERT INTO dulieuthuthap (id_thietbi, Loaidulieu, GiaTri,ThoiGian) VALUES (?, ?, ?, NOW())");
    $stmt->bind_param("isd", $id_thietbi, $loaidulieu, $giatri);
    $stmt->execute();
    $stmt->close();
}

if ($temp !== null) {
    insertData($conn, 7, 'NhietDo', $temp);
}
if ($humi !== null) {
    insertData($conn, 7, 'DoAm', $humi);
}
echo "✅ Du lieu duoc ghi thanh cong!";
$conn->close();
?>
