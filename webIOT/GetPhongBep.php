<?php
include("config/config.php");
$temp = isset($_GET['temp']) ? floatval($_GET['temp']) : null;
$humi = isset($_GET['humi']) ? floatval($_GET['humi']) : null;
$gas = isset($_GET['gas']) ? floatval($_GET['gas']) : null;

function insertData($conn, $id_thietbi, $loaidulieu, $giatri) {
    $stmt = $conn->prepare("INSERT INTO dulieuthuthap (id_thietbi, Loaidulieu, GiaTri,ThoiGian) VALUES (?, ?, ?, NOW())");
    $stmt->bind_param("isd", $id_thietbi, $loaidulieu, $giatri);
    $stmt->execute();
    $stmt->close();
}

if ($temp !== null) {
    insertData($conn, 12, 'NhietDo', $temp);
}
if ($humi !== null) {
    insertData($conn, 12, 'DoAm', $humi);
}
if ($gas !== null) {
    insertData($conn, 5, 'Gas', $gas);
}

echo "✅ Du lieu duoc ghi thanh cong!";
$conn->close();
?>
