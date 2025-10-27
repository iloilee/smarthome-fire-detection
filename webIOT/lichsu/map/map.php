<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <title>Bản đồ vị trí</title>
    <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
    <style>
        body {
            margin: 0;
            font-family: sans-serif;
            background-color: #f5f5f5;
        }
        h1 {
            text-align: center;
            color: #0288d1;
            margin-top: 20px;
        }
        #map {
            width: 100%;
            height: 500px;
            margin: 20px auto;
            max-width: 900px;
            border-radius: 10px;
            box-shadow: 0 0 10px #ccc;
        }
    </style>
</head>
<body>
<section style="max-width: 900px; margin: 20px auto; background: white; padding: 20px; border-radius: 10px; box-shadow: 0 0 10px #ccc;">
    <h2 style="color: #0288d1;">Giới thiệu hệ thống</h2>
    <p>
        Hệ thống nhà thông minh giúp giám sát và điều khiển các thiết bị trong nhà như đèn, máy lạnh, cảm biến khí gas, nhiệt độ và độ ẩm...
        Trang bản đồ dưới đây hiển thị vị trí lắp đặt các cảm biến trong mô hình hoặc ngoài thực tế.
    </p>
</section>

<h1>Vị trí cảm biến</h1>
<p style="text-align: center; color: #555;">Bản đồ hiển thị vị trí đặt cảm biến trong hệ thống nhà thông minh.</p>
<div style="text-align: center; margin-top: 10px; color: #444;">
    <strong>Địa điểm:</strong> Đại Học SPKTVL
</div>
<div id="map"></div>

<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
 
    const defaultLat = 10.249839;
    const defaultLng = 105.961568;
    const defaultZoom = 17;      

    const map = L.map('map').setView([0, 0], 2);


map.flyTo([defaultLat, defaultLng], defaultZoom, {
    duration: 2   
});



    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    L.marker([defaultLat, defaultLng])
        .addTo(map)
        .bindPopup("Vị trí mặc định: Vĩnh Long")
        .openPopup();
</script>
<footer style="text-align: center; color: #777; margin-top: 40px;">
    <p>Thực hiện bởi NHóm: – Đồ án PTUDIoT – Trường ĐHSPKTVL</p>
</footer>

</body>
</html>
