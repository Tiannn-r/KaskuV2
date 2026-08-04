<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

include "../koneksi.php";

$id_kelas = mysqli_real_escape_string($koneksi, $_GET['id_kelas'] ?? '');

if (empty($id_kelas)) {
    echo json_encode(["status" => "error", "message" => "ID Kelas diperlukan"]);
    exit;
}

// Total Pemasukan
$qMasuk = "SELECT COALESCE(SUM(nominal), 0) as total FROM kas WHERE id_kelas='$id_kelas'";
$rMasuk = mysqli_query($koneksi, $qMasuk);
$pemasukan = mysqli_fetch_assoc($rMasuk)['total'];

// Total Pengeluaran
$qKeluar = "SELECT COALESCE(SUM(nominal), 0) as total FROM pengeluaran WHERE id_kelas='$id_kelas'";
$rKeluar = mysqli_query($koneksi, $qKeluar);
$pengeluaran = mysqli_fetch_assoc($rKeluar)['total'];

// Saldo
$saldo = $pemasukan - $pengeluaran;

echo json_encode([
    "status" => "success",
    "pemasukan" => $pemasukan,
    "pengeluaran" => $pengeluaran,
    "saldo" => $saldo
]);
?>