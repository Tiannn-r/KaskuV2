import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * API Route: Healthcheck & Database Status
 * Endpoint: GET /api/health
 */
export async function GET() {
  const startTime = Date.now();
  let dbStatus = "disconnected";
  let latencyMs = 0;

  try {
    const supabase = await createClient();
    const isConfigured = 
      process.env.NEXT_PUBLIC_SUPABASE_URL && 
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder-project");

    if (isConfigured) {
      const { data, error } = await supabase.from("kelas").select("id").limit(1);
      latencyMs = Date.now() - startTime;
      dbStatus = error ? `error: ${error.message}` : "connected";
    } else {
      dbStatus = "mock_mode (placeholder credentials)";
      latencyMs = Date.now() - startTime;
    }

    return NextResponse.json({
      status: "healthy",
      service: "KasKu Modern API",
      version: "2.0.0",
      uptime: process.uptime ? Math.floor(process.uptime()) : 0,
      timestamp: new Date().toISOString(),
      database: {
        status: dbStatus,
        latency_ms: latencyMs,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "degraded",
        error: err.message,
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
