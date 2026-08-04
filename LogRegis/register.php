<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include "../koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$nama = mysqli_real_escape_string($koneksi, $data['nama'] ?? '');
$email = mysqli_real_escape_string($koneksi, $data['email'] ?? '');
$password = mysqli_real_escape_string($koneksi, $data['password'] ?? '');

if (empty($nama) || empty($email) || empty($password)) {
    echo json_encode(["status" => "error", "message" => "Semua field harus diisi"]);
    exit;
}

$cek = mysqli_query($koneksi, "SELECT * FROM users WHERE email='$email'");
if (mysqli_num_rows($cek) > 0) {
    echo json_encode(["status" => "error", "message" => "Email sudah terdaftar"]);
    exit;
}

$role = "bendahara";
if (strpos($password, "WL") !== false) {
    $role = "walas";
}

$query = "INSERT INTO users (nama, email, password, role) VALUES ('$nama', '$email', '$password', '$role')";

if (mysqli_query($koneksi, $query)) {
    echo json_encode(["status" => "success", "role" => $role]);
} else {
    echo json_encode(["status" => "error", "message" => "Gagal mendaftar"]);
}
?>