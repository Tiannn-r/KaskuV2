<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include "../koneksi.php";

$id_kelas = mysqli_real_escape_string($koneksi, $_GET['id_kelas'] ?? '');

if (empty($id_kelas)) {
    echo json_encode(["status" => "error", "message" => "ID Kelas diperlukan"]);
    exit;
}

$query = "SELECT k.tanggal, s.nama_siswa, k.nominal 
          FROM kas k 
          JOIN siswa s ON k.nis = s.nis 
          WHERE k.id_kelas='$id_kelas' 
          ORDER BY k.tanggal DESC, k.id_kas DESC";

$result = mysqli_query($koneksi, $query);
$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = $row;
}

echo json_encode(["status" => "success", "data" => $data]);
?>