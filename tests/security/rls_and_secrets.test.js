import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Supabase Security & RLS Audit (supabase/schema.sql & src/)", () => {
  const schemaPath = path.resolve(process.cwd(), "supabase/schema.sql");
  const schemaContent = fs.readFileSync(schemaPath, "utf-8");

  const requiredTables = [
    "kelas",
    "profiles",
    "siswa",
    "kas_transaksi",
    "pengeluaran",
    "audit_logs",
  ];

  it("seluruh tabel di schema public wajib mengaktifkan Row Level Security (RLS)", () => {
    requiredTables.forEach((table) => {
      const rlsRegex = new RegExp(`ALTER TABLE public\\.${table} ENABLE ROW LEVEL SECURITY;`, "i");
      expect(schemaContent).toMatch(rlsRegex);
    });
  });

  it("tabel transaksi dan pengeluaran memiliki kebijakan RLS spesifik untuk role bendahara / admin", () => {
    expect(schemaContent).toContain('CREATE POLICY "Bendahara & Admin dapat menambah kas"');
    expect(schemaContent).toContain('CREATE POLICY "Bendahara & Admin dapat menambah pengeluaran"');
    expect(schemaContent).toContain('CREATE POLICY "Semua orang dapat membaca data kas"');
  });

  it("kunci SUPABASE_SERVICE_ROLE_KEY tidak pernah diawali dengan NEXT_PUBLIC_", () => {
    const envExamplePath = path.resolve(process.cwd(), ".env.example");
    const envContent = fs.readFileSync(envExamplePath, "utf-8");

    expect(envContent).not.toMatch(/NEXT_PUBLIC_.*SERVICE_ROLE/i);
    expect(envContent).toContain("SUPABASE_SERVICE_ROLE_KEY=");
  });

  it("tidak ada Client Component ('use client') yang memanggil createAdminClient atau SUPABASE_SERVICE_ROLE_KEY", () => {
    function scanDir(dir) {
      const files = fs.readdirSync(dir);
      for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          scanDir(fullPath);
        } else if (file.endsWith(".jsx") || file.endsWith(".js")) {
          const content = fs.readFileSync(fullPath, "utf-8");
          if (content.includes('"use client"') || content.includes("'use client'")) {
            expect(content).not.toContain("createAdminClient");
            expect(content).not.toContain("SUPABASE_SERVICE_ROLE_KEY");
          }
        }
      }
    }

    scanDir(path.resolve(process.cwd(), "src/components"));
    scanDir(path.resolve(process.cwd(), "src/app"));
  });
});
