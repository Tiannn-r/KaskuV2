<?php
// KONEKSI DATABASE - XAMPP / phpMyAdmin
$host = "localhost";
$user = "root";
$pass = "";  // Default XAMPP password kosong
$db   = "miaw";

$koneksi = mysqli_connect($host, $user, $pass, $db,);

if (!$koneksi) {
    die(json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal: " . mysqli_connect_error()
    ]));
}

mysqli_set_charset($koneksi, "utf8mb4");
?>