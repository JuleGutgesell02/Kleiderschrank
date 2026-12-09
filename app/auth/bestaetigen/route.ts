// Ziel der Links aus Bestätigungs- und Passwort-Mails.
// Supabase hängt einen "code" (oder token_hash) an, den wir gegen eine Sitzung tauschen.
import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServer } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const weiter = url.searchParams.get("next") ?? "/schrank";
  const ziel = weiter.startsWith("/") && !weiter.startsWith("//") ? weiter : "/schrank";

  const sb = await supabaseServer();
  let ok = false;
  if (code) ok = !(await sb.auth.exchangeCodeForSession(code)).error;
  else if (tokenHash && type) ok = !(await sb.auth.verifyOtp({ type, token_hash: tokenHash })).error;

  return NextResponse.redirect(new URL(ok ? ziel : "/anmelden?fehler=link", url.origin));
}
