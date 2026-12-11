import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Se ejecuta antes de cada página del panel: renueva la sesión del administrador
// y manda al inicio de sesión a quien no la tenga. (La verificación completa de
// que sea administrador se hace además en cada página con exigirAdmin.)
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return respuesta;

  const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista, encabezados) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        Object.entries(encabezados ?? {}).forEach(([k, v]) => respuesta.headers.set(k, v));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const enLogin = request.nextUrl.pathname === "/admin/login";
  if (!data.user && !enLogin) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.search = "";
    return NextResponse.redirect(url);
  }
  respuesta.headers.set("X-Robots-Tag", "noindex, nofollow");
  return respuesta;
}

export const config = {
  matcher: ["/admin/:path*"],
};
