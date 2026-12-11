import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

/**
 * Cliente con la clave SECRETA. Solo existe en el servidor (el import "server-only"
 * rompe la compilación si alguien intenta usarlo en el navegador).
 * Se usa únicamente para llamar a la función crear_pedido.
 */
export function supabaseSecreto(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.SUPABASE_SECRET_KEY;
  if (!url || !clave) throw new Error("Falta SUPABASE_SECRET_KEY en .env.local");
  cliente ??= createClient(url, clave, { auth: { persistSession: false, autoRefreshToken: false } });
  return cliente;
}
