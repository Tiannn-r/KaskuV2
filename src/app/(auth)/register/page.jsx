import { redirect } from "next/navigation";

export default function RegisterPage() {
  // Pendaftaran publik dinonaktifkan: akun didaftarkan terpusat oleh Administrator
  redirect("/login");
}
