import "server-only";
import { z } from "zod";
import { obtenerAjustes } from "@/lib/catalogo";
import { supabasePublico, urlFoto } from "@/lib/supabase/publico";

// ---------- Validación (se hace SIEMPRE en el servidor) -------------------

export const esquemaItems = z
  .array(z.object({ varianteId: z.uuid(), cantidad: z.number().int().min(1).max(10) }))
  .min(1, "Tu carrito está vacío")
  .max(20, "Máximo 20 productos por pedido");

/** Acepta 0991234567, 099 123 4567, +593 99 123 4567 o 593991234567 → 0991234567 */
export function normalizarTelefono(t: string): string {
  const d = t.replace(/[^\d+]/g, "");
  if (/^\+?593\d{9}$/.test(d)) return "0" + d.slice(-9);
  return d;
}

const texto = (min: number, max: number, nombre: string) =>
  z
    .string()
    .transform((s) => s.replace(/\s+/g, " ").trim())
    .pipe(
      z
        .string()
        .min(min, min > 0 ? `${nombre}: escribe al menos ${min} caracteres` : undefined)
        .max(max, `${nombre}: máximo ${max} caracteres`)
        .refine((s) => !/[<>]/.test(s), `${nombre}: no uses los caracteres < >`),
    );

export const esquemaPedido = z.object({
  nombre: texto(3, 80, "Nombre").refine((s) => /\p{L}/u.test(s), "Escribe tu nombre"),
  telefono: z
    .string()
    .transform(normalizarTelefono)
    .pipe(z.string().regex(/^09\d{8}$/, "El celular debe tener 10 dígitos y empezar con 09")),
  ciudad: texto(2, 60, "Ciudad"),
  direccion: texto(5, 200, "Dirección"),
  referencia: texto(0, 200, "Referencia"),
  notas: texto(0, 500, "Notas"),
  items: esquemaItems,
  // Anti-robots: campo invisible que una persona deja vacío, y tiempo mínimo para llenar el formulario
  sitio_web: z.string().max(0),
  inicio: z.number().int(),
});

export type DatosPedido = z.input<typeof esquemaPedido>;

// ---------- Revisión del carrito con precios y stock actuales -------------

export type LineaRevisada = {
  varianteId: string;
  slug: string;
  nombre: string;
  talla: string;
  precio: number;
  foto: string;
  cantidad: number; // ya ajustada al stock disponible
  maximo: number;
  aviso: string | null;
};

export type CarritoRevisado = {
  lineas: LineaRevisada[];
  quitados: string[]; // nombres de productos que ya no están disponibles
  subtotal: number;
  envio: number;
  total: number;
  envioGratisDesde: number;
  costoEnvio: number;
};

type FilaVariante = {
  id: string;
  talla: string;
  stock: number;
  producto: { slug: string; nombre: string; precio: number | string; visible: boolean; fotos: { ruta: string; orden: number }[] } | null;
};

export function calcularEnvio(subtotal: number, costoEnvio: number, gratisDesde: number): number {
  return subtotal > gratisDesde ? 0 : costoEnvio;
}

export async function revisarItems(items: z.infer<typeof esquemaItems>): Promise<CarritoRevisado> {
  const [ajustes, consulta] = await Promise.all([
    obtenerAjustes(),
    supabasePublico()
      .from("variantes")
      .select("id, talla, stock, producto:productos(slug, nombre, precio, visible, fotos(ruta, orden))")
      .in("id", items.map((i) => i.varianteId)),
  ]);
  if (consulta.error) throw new Error("No se pudo revisar el carrito: " + consulta.error.message);
  const filas = new Map((consulta.data as unknown as FilaVariante[]).map((f) => [f.id, f]));

  const lineas: LineaRevisada[] = [];
  const quitados: string[] = [];
  for (const item of items) {
    const f = filas.get(item.varianteId);
    if (!f || !f.producto || !f.producto.visible || f.stock <= 0) {
      quitados.push(f?.producto ? `${f.producto.nombre} (talla ${f.talla})` : "Un producto");
      continue;
    }
    const maximo = Math.min(f.stock, 10);
    const cantidad = Math.min(item.cantidad, maximo);
    const foto = [...f.producto.fotos].sort((a, b) => a.orden - b.orden)[0];
    lineas.push({
      varianteId: f.id,
      slug: f.producto.slug,
      nombre: f.producto.nombre,
      talla: f.talla,
      precio: Number(f.producto.precio),
      foto: foto ? urlFoto(foto.ruta) : "",
      cantidad,
      maximo,
      aviso: cantidad < item.cantidad ? `Solo quedan ${maximo}` : null,
    });
  }

  const subtotal = Math.round(lineas.reduce((s, l) => s + l.precio * l.cantidad, 0) * 100) / 100;
  const envio = lineas.length ? calcularEnvio(subtotal, ajustes.costoEnvio, ajustes.envioGratisDesde) : 0;
  return {
    lineas,
    quitados,
    subtotal,
    envio,
    total: subtotal + envio,
    envioGratisDesde: ajustes.envioGratisDesde,
    costoEnvio: ajustes.costoEnvio,
  };
}
