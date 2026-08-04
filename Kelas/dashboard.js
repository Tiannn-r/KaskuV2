let idKelas = localStorage.getItem("id_kelas") || "1";
let namaKelas = localStorage.getItem("nama_kelas") || "Kelas";
let namaUser = localStorage.getItem("nama") || "Bendahara";

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("header-kelas").textContent = namaKelas;
  document.getElementById("header-nama").textContent = namaUser;
  loadDashboard();
  loadSiswa();
  loadPengeluaran();
  loadRiwayat();
});

function logout() {
  localStorage.clear();
  window.location.href = "../LogRegis/index.html";
}

function switchTab(tabName) {
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(c => c.style.display = "none");
  
  document.querySelector(`.tab[data-tab="${tabName}"]`).classList.add("active");
  document.getElementById("tab-" + tabName).style.display = "block";
}

function formatRupiah(num) {
  return "Rp " + parseInt(num || 0).toLocaleString("id-ID");
}

async function loadDashboard() {
  try {
    const res = await fetch("../API/get_dashboard.php?id_kelas=" + idKelas);
    const data = await res.json();
    
    if (data.status === "success") {
      document.getElementById("total-saldo").textContent = formatRupiah(data.saldo);
      document.getElementById("total-masuk").textContent = formatRupiah(data.pemasukan);
      document.getElementById("total-keluar").textContent = formatRupiah(data.pengeluaran);
    }
  } catch (err) {
    console.error("Error load dashboard:", err);
  }
}

async function loadSiswa() {
  try {
    const res = await fetch("../API/get_siswa.php?id_kelas=" + idKelas);
    const data = await res.json();
    
    const select = document.getElementById("select-siswa");
    const tbody = document.getElementById("tbody-siswa");
    
    select.innerHTML = '<option value="">-- Pilih Siswa --</option>';
    tbody.innerHTML = "";
    
    if (data.status === "success" && data.data) {
      data.data.forEach(s => {
        select.innerHTML += `<option value="${s.nis}">${s.nama_siswa}</option>`;
        tbody.innerHTML += `
          <tr>
            <td>${s.nis}</td>
            <td>${s.nama_siswa}</td>
            <td>${formatRupiah(s.total_bayar)}</td>
          </tr>
        `;
      });
    }
  } catch (err) {
    console.error("Error load siswa:", err);
  }
}

async function loadPengeluaran() {
  try {
    const res = await fetch("../API/get_pengeluaran.php?id_kelas=" + idKelas);
    const data = await res.json();
    
    const tbody = document.getElementById("tbody-pengeluaran");
    tbody.innerHTML = "";
    
    if (data.status === "success" && data.data) {
      data.data.forEach(p => {
        tbody.innerHTML += `
          <tr>
            <td>${p.tanggal}</td>
            <td>${p.deskripsi}</td>
            <td>${formatRupiah(p.nominal)}</td>
          </tr>
        `;
      });
    }
  } catch (err) {
    console.error("Error load pengeluaran:", err);
  }
}

async function loadRiwayat() {
  try {
    const res = await fetch("../API/get_riwayat.php?id_kelas=" + idKelas);
    const data = await res.json();
    
    const tbody = document.getElementById("tbody-riwayat");
    tbody.innerHTML = "";
    
    if (data.status === "success" && data.data) {
      data.data.forEach(r => {
        tbody.innerHTML += `
          <tr>
            <td>${r.tanggal}</td>
            <td>${r.nama_siswa}</td>
            <td>${formatRupiah(r.nominal)}</td>
          </tr>
        `;
      });
    }
  } catch (err) {
    console.error("Error load riwayat:", err);
  }
}

async function tambahKas() {
  const nis = document.getElementById("select-siswa").value;
  const nominal = document.getElementById("nominal-kas").value;
  
  if (!nis) {
    alert("Pilih siswa terlebih dahulu!");
    return;
  }
  if (!nominal || nominal <= 0) {
    alert("Masukkan nominal yang valid!");
    return;
  }
  
  try {
    const res = await fetch("../API/tambah_kas.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nis, id_kelas: idKelas, nominal })
    });
    
    const data = await res.json();
    
    if (data.status === "success") {
      alert("Pembayaran berhasil disimpan!");
      loadDashboard();
      loadSiswa();
      loadRiwayat();
    } else {
      alert(data.message || "Gagal menyimpan pembayaran!");
    }
  } catch (err) {
    console.error(err);
    alert("Error koneksi ke server!");
  }
}

async function tambahPengeluaran() {
  const deskripsi = document.getElementById("desc-pengeluaran").value;
  const nominal = document.getElementById("nominal-pengeluaran").value;
  
  if (!deskripsi) {
    alert("Masukkan deskripsi pengeluaran!");
    return;
  }
  if (!nominal || nominal <= 0) {
    alert("Masukkan nominal yang valid!");
    return;
  }
  
  try {
    const res = await fetch("../API/tambah_pengeluaran.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_kelas: idKelas, deskripsi, nominal })
    });
    
    const data = await res.json();
    
    if (data.status === "success") {
      alert("Pengeluaran berhasil dicatat!");
      document.getElementById("desc-pengeluaran").value = "";
      document.getElementById("nominal-pengeluaran").value = "";
      loadDashboard();
      loadPengeluaran();
    } else {
      alert(data.message || "Gagal menyimpan pengeluaran!");
    }
  } catch (err) {
    console.error(err);
    alert("Error koneksi ke server!");
  }
}