import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

/** Cliente con la sesión del administrador (cookies). Se crea uno nuevo por cada petición. */
export async function supabaseSesion() {
  const almacen = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Desde una página no se pueden escribir cookies; el proxy ya renovó la sesión.
        }
      },
    },
  });
}

/**
 * Comprobación REAL de seguridad del panel: valida la sesión con Supabase y que el usuario
 * esté en la tabla "administradores". Si no, lo manda al inicio de sesión.
 */
export const exigirAdmin = cache(async () => {
  const supabase = await supabaseSesion();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (esAdmin !== true) redirect("/admin/login?error=permiso");
  return { supabase, usuario: data.user };
});

/** Llama a una función del panel y devuelve su resultado, o lanza un error legible. */
export async function rpcAdmin<T>(funcion: string, args?: Record<string, unknown>): Promise<T> {
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase.rpc(funcion, args);
  if (error) throw new Error(error.message);
  return data as T;
}
