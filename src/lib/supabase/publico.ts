import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cliente: SupabaseClient | null = null;

export class FaltaConfiguracion extends Error {
  constructor() {
    super("FALTA_CONFIGURAR_SUPABASE");
  }
}

export function supabaseConfigurado(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
}

/** Cliente de solo lectura para el catálogo: entra como visitante anónimo, así que la seguridad (RLS) aplica. */
export function supabasePublico(): SupabaseClient {
  if (!supabaseConfigurado()) throw new FaltaConfiguracion();
  cliente ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cliente;
}

/** URL pública de una foto. Las de ejemplo están en /public; las reales en el bucket "productos". */
export function urlFoto(ruta: string): string {
  if (ruta.startsWith("/") || ruta.startsWith("http")) return ruta;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/productos/${ruta}`;
}
