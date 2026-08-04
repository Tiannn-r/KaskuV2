<?php
// KONEKSI DATABASE - XAMPP / phpMyAdmin
$host = "localhost";
$user = "root";
$pass = "";  // Default XAMPP password kosong
$db   = "miaw";
$port = 3307; // Port default MySQL

$koneksi = mysqli_connect($host, $user, $pass, $db, $port);

if (!$koneksi) {
    die(json_encode([
        "status" => "error",
        "message" => "Koneksi database gagal: " . mysqli_connect_error()
    ]));
}

mysqli_set_charset($koneksi, "utf8mb4");
?>