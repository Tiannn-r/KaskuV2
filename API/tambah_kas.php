<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include "../koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$nis = mysqli_real_escape_string($koneksi, $data['nis'] ?? '');
$id_kelas = mysqli_real_escape_string($koneksi, $data['id_kelas'] ?? '');
$nominal = mysqli_real_escape_string($koneksi, $data['nominal'] ?? '');

if (empty($nis) || empty($id_kelas) || empty($nominal)) {
    echo json_encode(["status" => "error", "message" => "Semua field harus diisi"]);
    exit;
}

$tanggal = date("Y-m-d");

$query = "INSERT INTO kas (nis, id_kelas, nominal, tanggal) VALUES ('$nis', '$id_kelas', '$nominal', '$tanggal')";

if (mysqli_query($koneksi, $query)) {
    echo json_encode(["status" => "success", "message" => "Pembayaran berhasil disimpan"]);
} else {
    echo json_encode(["status" => "error", "message" => "Gagal menyimpan pembayaran"]);
}
?>