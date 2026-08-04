<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include "../koneksi.php";

$id_kelas = mysqli_real_escape_string($koneksi, $_GET['id_kelas'] ?? '');

if (empty($id_kelas)) {
    echo json_encode(["status" => "error", "message" => "ID Kelas diperlukan"]);
    exit;
}

$query = "SELECT tanggal, deskripsi, nominal FROM pengeluaran WHERE id_kelas='$id_kelas' ORDER BY tanggal DESC";
$result = mysqli_query($koneksi, $query);
$data = [];

while ($row = mysqli_fetch_assoc($result)) {
    $data[] = $row;
}

echo json_encode(["status" => "success", "data" => $data]);
?>