import { updateSession } from "@/lib/supabase/middleware";
import { NextResponse } from "next/server";

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Perbarui session Supabase via Cookies
  const { supabaseResponse, user, supabase } = await updateSession(request);

  const isConfigured =
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder-project");

  // Jika Supabase belum dikonfigurasi (mode demo/mock lokal)
  if (!isConfigured) {
    const demoCookie = request.cookies.get("kasku_demo_user")?.value;
    let demoUser = null;
    if (demoCookie) {
      try {
        demoUser = JSON.parse(demoCookie);
      } catch {}
    }

    const isAuthPage = pathname === "/login" || pathname === "/register";

    // 1. Alur Baru: Wajib Login Dulu (Login-First Flow)
    if (!demoUser && !isAuthPage) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }

    // 2. Proteksi Rute Admin (/admin)
    if (pathname.startsWith("/admin")) {
      if (!demoUser || demoUser.role !== "admin") {
        const url = request.nextUrl.clone();
        url.pathname = "/";
        return NextResponse.redirect(url);
      }
    }

    // 3. Rute Kelas (/kelas/[id]) dapat dikunjungi semua pengguna yang sudah login
    //    (Hak ubah data tetap dibatasi ke Bendahara & Admin di komponen dan action)

    // 4. Redirect jika sudah login demo dan buka /login atau /register
    if (isAuthPage && demoUser) {
      const url = request.nextUrl.clone();
      url.pathname = demoUser.role === "admin" ? "/admin" : "/";
      return NextResponse.redirect(url);
    }

    return supabaseResponse;
  }

  const isAuthPage = pathname === "/login" || pathname === "/register";

  // 1. Alur Baru: Wajib Login Dulu (Mode Supabase Live)
  if (!user && !isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("redirect", pathname);
    return NextResponse.redirect(url);
  }

  // 2. Proteksi Rute Admin (/admin/**)
  if (pathname.startsWith("/admin")) {
    // Periksa role admin di tabel profiles
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/";
      return NextResponse.redirect(url);
    }
  }

  // 3. Rute Dashboard Kelas (/kelas/[id]/**) dapat dikunjungi seluruh pengguna terautentikasi
  //    (Mutasi data kas & pengeluaran tetap dibatasi via RLS & role check untuk Bendahara/Admin)

  // 4. Redirect jika sudah login saat mengakses /login atau /register
  if (isAuthPage && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, id_kelas")
      .eq("id", user.id)
      .single();

    const url = request.nextUrl.clone();
    url.pathname = profile?.role === "admin" ? "/admin" : "/";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
