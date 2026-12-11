"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { esquemaItems, esquemaPedido, revisarItems, type CarritoRevisado, type DatosPedido } from "@/lib/pedidos";
import { supabaseSecreto } from "@/lib/supabase/secreto";

/** Devuelve el carrito con precios, stock y totales calculados por el servidor. */
export async function revisarCarrito(items: unknown): Promise<CarritoRevisado | null> {
  const r = esquemaItems.safeParse(items);
  if (!r.success) return null;
  return revisarItems(r.data);
}

export type ResultadoPedido =
  | { ok: true; id: string; numero: number }
  | { ok: false; error: string; campos?: Record<string, string> };

const TIEMPO_MINIMO_MS = 4000; // una persona tarda más que esto en llenar el formulario

export async function enviarPedido(datos: DatosPedido): Promise<ResultadoPedido> {
  const r = esquemaPedido.safeParse(datos);
  if (!r.success) {
    const campos: Record<string, string> = {};
    for (const issue of r.error.issues) {
      const campo = String(issue.path[0] ?? "general");
      campos[campo] ??= issue.message;
    }
    if (campos.sitio_web || campos.inicio) return { ok: false, error: "No pudimos procesar el pedido. Recarga la página e inténtalo de nuevo." };
    return { ok: false, error: campos.items ?? "Revisa los datos marcados en rojo.", campos };
  }
  const d = r.data;
  if (Date.now() - d.inicio < TIEMPO_MINIMO_MS) {
    return { ok: false, error: "Fuiste muy rápido 🙂 Revisa tus datos y vuelve a enviar." };
  }

  // Huella anónima de la IP (no se guarda la IP real) para limitar pedidos repetidos
  const h = await headers();
  const ip = h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? h.get("x-real-ip") ?? "desconocida";
  const sal = process.env.SUPABASE_SECRET_KEY ?? "volta";
  const ipHash = createHash("sha256").update(sal + ip).digest("hex").slice(0, 32);

  const { data, error } = await supabaseSecreto()
    .rpc("crear_pedido", {
      p_nombre: d.nombre,
      p_telefono: d.telefono,
      p_ciudad: d.ciudad,
      p_direccion: d.direccion,
      p_referencia: d.referencia,
      p_notas: d.notas,
      p_items: d.items.map((i) => ({ variante_id: i.varianteId, cantidad: i.cantidad })),
      p_ip_hash: ipHash,
    })
    .single<{ pedido_id: string; numero: number; total: number }>();

  if (error) {
    // Los mensajes de la base de datos con código P0001 están escritos para el cliente
    if (error.code === "P0001") return { ok: false, error: error.message };
    console.error("crear_pedido:", error.message);
    return { ok: false, error: "No pudimos guardar tu pedido. Inténtalo de nuevo en un momento." };
  }
  return { ok: true, id: data.pedido_id, numero: data.numero };
}

export type { CarritoRevisado };
export type ItemsCarrito = z.input<typeof esquemaItems>;
