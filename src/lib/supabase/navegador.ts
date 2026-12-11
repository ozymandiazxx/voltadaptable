"use client";

import { createBrowserClient } from "@supabase/ssr";

/** Cliente del navegador con la sesión del administrador (para subir fotos directo a Supabase). */
export function supabaseNavegador() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
