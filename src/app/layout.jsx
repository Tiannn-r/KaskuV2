import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata = {
  title: {
    default: "KasKu - Sistem Kas Kelas Digital Modern",
    template: "%s | KasKu",
  },
  description:
    "Aplikasi web modern untuk transparansi kas kelas, iuran siswa, dan pencatatan pengeluaran berbasis Next.js dan Supabase.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={`${poppins.variable} scroll-smooth`} suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased selection:bg-brand-500 selection:text-white dark:bg-slate-950 dark:text-slate-50"
      >
        {children}
      </body>
    </html>
  );
}
