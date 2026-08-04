<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include "../koneksi.php";

$id_kelas = mysqli_real_escape_string($koneksi, $_GET['id_kelas'] ?? '');

if (empty($id_kelas)) {
    echo json_encode(["status" => "error", "message" => "ID Kelas diperlukan"]);
    exit;
}

$query = "SELECT s.nis, s.nama_siswa, COALESCE(SUM(k.nominal), 0) as total_bayar 
          FROM siswa s 
          LEFT JOIN kas k ON s.nis = k.nis 
          WHERE s.id_kelas='$id_kelas' 
          GROUP BY s.nis, s.nama_siswa 
          ORDER BY s.nama_siswa";

$result = mysqli_query($koneksi, $query);
$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = $row;
}

echo json_encode(["status" => "success", "data" => $data]);
?>