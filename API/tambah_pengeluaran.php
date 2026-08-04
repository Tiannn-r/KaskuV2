<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include "../koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$id_kelas = mysqli_real_escape_string($koneksi, $data['id_kelas'] ?? '');
$deskripsi = mysqli_real_escape_string($koneksi, $data['deskripsi'] ?? '');
$nominal = mysqli_real_escape_string($koneksi, $data['nominal'] ?? '');

if (empty($id_kelas) || empty($deskripsi) || empty($nominal)) {
    echo json_encode(["status" => "error", "message" => "Semua field harus diisi"]);
    exit;
}

$tanggal = date("Y-m-d");

$query = "INSERT INTO pengeluaran (id_kelas, deskripsi, nominal, tanggal) VALUES ('$id_kelas', '$deskripsi', '$nominal', '$tanggal')";

if (mysqli_query($koneksi, $query)) {
    echo json_encode(["status" => "success"]);
} else {
    echo json_encode(["status" => "error", "message" => "Gagal menyimpan pengeluaran"]);
}
?>