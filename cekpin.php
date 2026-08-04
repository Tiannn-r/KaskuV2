<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include "koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$id_kelas = mysqli_real_escape_string($koneksi, $data['id_kelas'] ?? '');
$pin = mysqli_real_escape_string($koneksi, $data['pin'] ?? '');

if (empty($id_kelas) || empty($pin)) {
    echo json_encode(["status" => "error", "message" => "ID Kelas dan PIN harus diisi"]);
    exit;
}

$query = "SELECT * FROM kelas WHERE id_kelas='$id_kelas' AND pin_kelas='$pin'";
$result = mysqli_query($koneksi, $query);

if (mysqli_num_rows($result) > 0) {
    $kelas = mysqli_fetch_assoc($result);
    echo json_encode([
        "status" => "success",
        "nama_kelas" => $kelas['nama_kelas'],
        "jurusan" => $kelas['jurusan']
    ]);
} else {
    echo json_encode(["status" => "error", "message" => "PIN salah!"]);
}
?>