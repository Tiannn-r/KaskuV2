import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Pengecekan apakah URL Supabase riil telah dikonfigurasi
 */
export function isSupabaseConfigured() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return Boolean(url && !url.includes("placeholder-project"));
}

/**
 * Supabase Client Factory untuk React Server Components & Server Actions
 * Kompatibel dengan Next.js 15 async cookies() & Test Runner
 */
export async function createClient() {
  let cookieStore = {
    getAll: () => [],
    set: () => {},
  };

  try {
    cookieStore = await cookies();
  } catch {
    // Dipanggil di luar request store (misal: Unit Test runner Vitest / Scripts)
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-anon-key";

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return typeof cookieStore.getAll === "function" ? cookieStore.getAll() : [];
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            typeof cookieStore.set === "function" && cookieStore.set(name, value, options)
          );
        } catch {
          // Dipanggil dari Server Component, abaikan
        }
      },
    },
  });
}

/**
 * Supabase Admin Client menggunakan Service Role Key (Bypass RLS untuk Server Only)
 */
export async function createAdminClient() {
  let cookieStore = {
    getAll: () => [],
    set: () => {},
  };

  try {
    cookieStore = await cookies();
  } catch {}

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "placeholder-key";

  return createServerClient(supabaseUrl, serviceKey, {
    cookies: {
      getAll() {
        return typeof cookieStore.getAll === "function" ? cookieStore.getAll() : [];
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            typeof cookieStore.set === "function" && cookieStore.set(name, value, options)
          );
        } catch {}
      },
    },
  });
}
