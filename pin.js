let pinValue = "";
let selectedKelas = "";
let selectedKelasNama = "";

const kelasMap = {
  "1": "XII-A (RPL)",
  "2": "XII-B (TKJ)",
  "3": "XII-C (AKL)",
  "4": "XII-D (BDP)",
  "5": "XI-A (RPL)",
  "6": "XI-B (TKJ)",
  "7": "XI-C (AKL)",
  "8": "XI-D (BDP)",
  "9": "X-A (RPL)",
  "10": "X-B (TKJ)",
  "11": "X-C (AKL)",
  "12": "X-D (BDP)"
};

function pilihKelas() {
  const select = document.getElementById("pilih-kelas");
  selectedKelas = select.value;

  if (selectedKelas) {
    selectedKelasNama = kelasMap[selectedKelas] || "Kelas " + selectedKelas;
    document.getElementById("nama-kelas-terpilih").textContent = "Kelas: " + selectedKelasNama;
    document.getElementById("step-kelas").style.display = "none";
    document.getElementById("step-pin").style.display = "block";
    pinValue = "";
    updateDots();
  }
}

function kembaliPilihKelas() {
  document.getElementById("step-kelas").style.display = "block";
  document.getElementById("step-pin").style.display = "none";
  pinValue = "";
  updateDots();
  document.getElementById("pin-error").textContent = "";
}

function addPin(num) {
  if (pinValue.length < 4) {
    pinValue += num;
    updateDots();

    if (pinValue.length === 4) {
      verifyPin();
    }
  }
}

function deletePin() {
  if (pinValue.length > 0) {
    pinValue = pinValue.slice(0, -1);
    updateDots();
  }
  document.getElementById("pin-error").textContent = "";
}

function clearPin() {
  pinValue = "";
  updateDots();
  document.getElementById("pin-error").textContent = "";
}

function updateDots() {
  for (let i = 1; i <= 4; i++) {
    const dot = document.getElementById("dot" + i);
    if (pinValue.length >= i) {
      dot.classList.add("filled");
    } else {
      dot.classList.remove("filled");
    }
  }
}

async function verifyPin() {
  const errorEl = document.getElementById("pin-error");

  try {
    const res = await fetch("cekpin.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id_kelas: selectedKelas,
        pin: pinValue
      })
    });

    const data = await res.json();

    if (data.status === "success") {
      localStorage.setItem("id_kelas", selectedKelas);
      localStorage.setItem("nama_kelas", selectedKelasNama);
      window.location.href = "Kelas/dashboard.html";
    } else {
      errorEl.textContent = data.message || "PIN salah!";
      pinValue = "";
      updateDots();
    }
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Error koneksi ke server!";
    pinValue = "";
    updateDots();
  }
}