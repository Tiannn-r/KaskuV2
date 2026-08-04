<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

include "../koneksi.php";

$data = json_decode(file_get_contents("php://input"), true);

$email = mysqli_real_escape_string($koneksi, $data['email'] ?? '');
$password = mysqli_real_escape_string($koneksi, $data['password'] ?? '');

if (empty($email) || empty($password)) {
    echo json_encode(["status" => "fail", "message" => "Email dan password harus diisi"]);
    exit;
}

$query = "SELECT * FROM users WHERE email='$email' AND password='$password'";
$result = mysqli_query($koneksi, $query);

if (mysqli_num_rows($result) > 0) {
    $user = mysqli_fetch_assoc($result);

    echo json_encode([
        "status" => "success",
        "role" => $user['role'],
        "nama" => $user['nama']
    ]);
} else {
    echo json_encode(["status" => "fail", "message" => "Email atau password salah"]);
}
?>