import { NextResponse, type NextRequest } from "next/server";

/**
 * CORS for the API, so a website on another domain (for example bhaus.in calling
 * api.bhaus.in) can send bookings and use the admin panel.
 * Allowed sites come from CORS_ORIGINS (comma separated); these are always allowed too.
 */
const DEFAULT_ORIGINS = [
  "https://bhaus.in",
  "https://www.bhaus.in",
  "https://beehaus-ten.vercel.app",
  "http://localhost:3000",
];

const allowedOrigins = new Set(
  [...DEFAULT_ORIGINS, ...(process.env.CORS_ORIGINS ?? "").split(",")]
    .map((o) => o.trim().replace(/\/+$/, ""))
    .filter(Boolean),
);

const corsHeaders = {
  "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Max-Age": "86400",
};

export function proxy(request: NextRequest) {
  const origin = request.headers.get("origin") ?? "";
  const allowed = allowedOrigins.has(origin);

  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: allowed ? { "Access-Control-Allow-Origin": origin, Vary: "Origin", ...corsHeaders } : { Vary: "Origin" },
    });
  }

  const response = NextResponse.next();
  if (allowed) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    for (const [k, v] of Object.entries(corsHeaders)) response.headers.set(k, v);
  }
  response.headers.append("Vary", "Origin");
  return response;
}

export const config = {
  matcher: "/api/:path*",
};
