document.addEventListener("DOMContentLoaded", () => {
  const role = localStorage.getItem("role");
  if (role !== "admin") {
    alert("Akses ditolak! Anda bukan admin.");
    window.location.href = "../LogRegis/index.html";
    return;
  }
  loadKelas();
});

function logout() {
  localStorage.clear();
  window.location.href = "../LogRegis/index.html";
}

async function loadKelas() {
  try {
    const res = await fetch("get_kelas.php");
    const data = await res.json();
    
    const tbody = document.getElementById("tbody-kelas");
    tbody.innerHTML = "";
    
    if (data.status === "success" && data.data) {
      data.data.forEach(k => {
        tbody.innerHTML += `
          <tr>
            <td>${k.nama_kelas}</td>
            <td>${k.jurusan}</td>
            <td>${k.wali_kelas}</td>
            <td><code>${k.pin_kelas}</code></td>
            <td>
              <button class="btn-small" onclick="resetPin(${k.id_kelas})">Reset PIN</button>
            </td>
          </tr>
        `;
      });
    }
  } catch (err) {
    console.error("Error load kelas:", err);
  }
}

async function resetPin(idKelas) {
  const newPin = prompt("Masukkan PIN baru (4 digit):");
  
  if (!newPin || newPin.length !== 4 || isNaN(newPin)) {
    alert("PIN harus 4 digit angka!");
    return;
  }
  
  try {
    const res = await fetch("reset_pin.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id_kelas: idKelas, pin_baru: newPin })
    });
    
    const data = await res.json();
    
    if (data.status === "success") {
      alert("PIN berhasil direset!");
      loadKelas();
    } else {
      alert(data.message || "Gagal reset PIN!");
    }
  } catch (err) {
    console.error(err);
    alert("Error koneksi ke server!");
  }
}