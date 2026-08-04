function toggleAuth(mode) {
  const loginView = document.getElementById("view-login");
  const registerView = document.getElementById("view-register");

  if (mode === "register") {
    loginView.style.display = "none";
    registerView.style.display = "block";
  } else {
    loginView.style.display = "block";
    registerView.style.display = "none";
  }
}

async function prosesLogin() {
  const email = document.getElementById("inp-email").value;
  const password = document.getElementById("inp-pass").value;
  const errorEl = document.getElementById("login-error");

  errorEl.textContent = "";

  if (!email || !password) {
    errorEl.textContent = "Email dan password harus diisi!";
    return;
  }

  try {
    const res = await fetch("login.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();

    if (data.status === "success") {
      localStorage.setItem("role", data.role);
      localStorage.setItem("nama", data.nama);

      if (data.role === "admin") {
        window.location.href = "../Admin/admin.html";
      } else {
        window.location.href = "../pilih_kelas.html";
      }
    } else {
      errorEl.textContent = data.message || "Login gagal!";
    }
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Error koneksi ke server!";
  }
}

async function prosesRegister() {
  const nama = document.getElementById("reg-nama").value;
  const email = document.getElementById("reg-email").value;
  const password = document.getElementById("reg-pass").value;
  const errorEl = document.getElementById("register-error");

  errorEl.textContent = "";

  if (!nama || !email || !password) {
    errorEl.textContent = "Semua field harus diisi!";
    return;
  }

  try {
    const res = await fetch("register.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nama, email, password })
    });

    const data = await res.json();

    if (data.status === "success") {
      alert("Register berhasil sebagai " + data.role + "! Silakan login.");
      toggleAuth("login");
    } else {
      errorEl.textContent = data.message || "Registrasi gagal!";
    }
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Error koneksi ke server!";
  }
}