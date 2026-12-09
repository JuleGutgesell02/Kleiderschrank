// Läuft vor jeder Seite: frischt die Login-Sitzung auf und schickt
// nicht angemeldete Personen zur Anmeldung.
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL, supabaseEingerichtet } from "@/lib/supabase/config";

const OEFFENTLICH = ["/", "/anmelden", "/registrieren", "/passwort-vergessen", "/auth", "/datenschutz", "/impressum"];

function istOeffentlich(pfad: string) {
  return OEFFENTLICH.some((p) => pfad === p || (p !== "/" && pfad.startsWith(p + "/")));
}

export async function proxy(request: NextRequest) {
  // Demo-Modus: kein Login nötig
  if (!supabaseEingerichtet) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const angemeldet = !!data?.claims?.sub;
  const pfad = request.nextUrl.pathname;

  if (!angemeldet && !istOeffentlich(pfad) && !pfad.startsWith("/api")) {
    const url = request.nextUrl.clone();
    url.pathname = "/anmelden";
    url.search = "";
    return NextResponse.redirect(url);
  }
  if (angemeldet && (pfad === "/" || pfad === "/anmelden" || pfad === "/registrieren")) {
    const url = request.nextUrl.clone();
    url.pathname = "/schrank";
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icons/|stil/|.*\\.(?:svg|png|jpg|jpeg|webp|ico)$).*)"],
};
