"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Mail, Lock, LogIn } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { loginAction } from "@/actions/authActions";

export default function LoginPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [email, setEmail] = useState("siswa@kasku.com");
  const [password, setPassword] = useState("siswa123");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg("");

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      try {
        const res = await loginAction(formData);
        if (res.success) {
          router.push(res.redirectUrl || "/");
          router.refresh();
        } else {
          setErrorMsg(res.error || "Login gagal. Silakan periksa kembali email & password.");
        }
      } catch (err) {
        setErrorMsg("Terjadi kesalahan jaringan saat proses masuk.");
      }
    });
  };

  // Demo fill helper
  const fillCredentials = (type) => {
    if (type === "admin") {
      setEmail("admin@kasku.com");
      setPassword("admin123");
    } else if (type === "walas") {
      setEmail("walas@kasku.com");
      setPassword("walasWL123");
    } else if (type === "bendahara") {
      setEmail("bendahara@kasku.com");
      setPassword("bendahara123");
    } else {
      setEmail("siswa@kasku.com");
      setPassword("siswa123");
    }
    setErrorMsg("");
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="shadow-xl border-slate-200/80 dark:border-slate-800">
        <Card.Header className="text-center pb-2">
          <div className="inline-flex items-center justify-center w-16 h-16 mx-auto mb-2 drop-shadow-md">
            <Image
              src="/logo.png"
              alt="KasKu Logo"
              width={64}
              height={64}
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <Card.Title className="text-xl">Masuk KasKu</Card.Title>
        </Card.Header>

        <Card.Content>
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg ? (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-xs font-medium text-rose-600 dark:text-rose-400 animate-in fade-in">
                {errorMsg}
              </div>
            ) : null}

            <Input
              name="email"
              label="Email"
              type="email"
              icon={Mail}
              placeholder="nama@kasku.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <Input
              name="password"
              label="Kata Sandi"
              type="password"
              icon={Lock}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <Button
              type="submit"
              variant="primary"
              className="w-full mt-2"
              size="lg"
              disabled={isPending}
            >
              <LogIn className={`w-4 h-4 mr-2 transition-transform ${isPending ? "animate-spin" : ""}`} />
              <span>{isPending ? "Memproses..." : "Masuk"}</span>
            </Button>
          </form>

          {/* Quick-fill Demo Roles */}
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => fillCredentials("siswa")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center ${
                  email.includes("siswa")
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 ring-2 ring-brand-500/20"
                    : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Siswa
              </button>
              <button
                type="button"
                onClick={() => fillCredentials("bendahara")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center ${
                  email.includes("bendahara")
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 ring-2 ring-brand-500/20"
                    : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Bendahara
              </button>
              <button
                type="button"
                onClick={() => fillCredentials("walas")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center ${
                  email.includes("walas")
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 ring-2 ring-brand-500/20"
                    : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Wali Kelas
              </button>
              <button
                type="button"
                onClick={() => fillCredentials("admin")}
                className={`py-2 px-1 rounded-xl text-xs font-semibold border transition-all text-center ${
                  email.includes("admin")
                    ? "border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300 ring-2 ring-brand-500/20"
                    : "border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Admin
              </button>
            </div>
          </div>
        </Card.Content>
      </Card>
    </div>
  );
}
