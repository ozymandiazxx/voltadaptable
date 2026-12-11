import "server-only";
import { exigirAdmin, rpcAdmin } from "@/lib/supabase/sesion";
import type { TipoTalla } from "@/lib/tallas";

export type Estado = "nuevo" | "confirmado" | "pagado" | "entregado" | "cancelado";

export const ESTADOS: { valor: Estado; texto: string; color: string }[] = [
  { valor: "nuevo", texto: "Nuevo", color: "bg-volt text-tinta" },
  { valor: "confirmado", texto: "Confirmado", color: "bg-sky-100 text-sky-900" },
  { valor: "pagado", texto: "Pagado", color: "bg-emerald-100 text-emerald-900" },
  { valor: "entregado", texto: "Entregado", color: "bg-tinta text-white" },
  { valor: "cancelado", texto: "Cancelado", color: "bg-humo text-gris line-through" },
];

/** A qué estados se puede pasar desde cada estado (igual que en la base de datos). */
export const SIGUIENTES: Record<Estado, Estado[]> = {
  nuevo: ["confirmado", "pagado", "cancelado"],
  confirmado: ["pagado", "entregado", "cancelado"],
  pagado: ["entregado", "cancelado"],
  entregado: [],
  cancelado: [],
};

export type Resumen = {
  por_estado: Partial<Record<Estado, number>>;
  mes: { pedidos: number; ventas: number; ganancia: number };
  agotados: number;
  stock_bajo: { producto_id: string; nombre: string; talla: string; stock: number }[];
  ultimos: { id: string; numero: number; estado: Estado; cliente_nombre: string; total: number; creado_en: string }[];
};

export type ProductoLista = {
  id: string; slug: string; nombre: string; marca: string; categoria: string;
  precio: number; precio_antes: number | null; costo: number; visible: boolean; destacado: boolean;
  stock: number; tallas: { talla: string; stock: number }[]; foto: string | null;
};

export type ProductoAdmin = {
  id: string; slug: string; nombre: string; marca: string; categoria_id: number; genero: string; descripcion: string;
  precio: number; precio_antes: number | null; costo: number; tipo_talla: TipoTalla; destacado: boolean; visible: boolean;
  variantes: { talla: string; stock: number }[]; fotos: string[];
};

export type PedidoLista = {
  id: string; numero: number; estado: Estado; cliente_nombre: string; telefono: string; ciudad: string;
  subtotal: number; costo_envio: number; total: number; costo_total: number; ganancia: number; creado_en: string; productos: string;
};

export type PedidoDetalle = PedidoLista & {
  direccion: string; referencia: string; notas: string; forma_pago: string; referencia_pago: string; nota_interna: string;
  stock_descontado: boolean; actualizado_en: string;
  items: { producto_id: string | null; producto_nombre: string; talla: string; cantidad: number; precio_unitario: number; costo_unitario: number; subtotal: number; stock_actual: number | null }[];
};

export type GananciaMes = { mes: string; pedidos: number; ventas: number; costo: number; ganancia: number; envios_cobrados: number };

export const obtenerResumen = () => rpcAdmin<Resumen>("admin_resumen");
export const listarProductosAdmin = () => rpcAdmin<ProductoLista[]>("admin_productos");
export const obtenerProductoAdmin = (id: string) => rpcAdmin<ProductoAdmin | null>("admin_producto", { p_id: id });
export const listarPedidos = (estado: Estado | null) => rpcAdmin<PedidoLista[]>("admin_pedidos", { p_estado: estado });
export const obtenerPedido = (id: string) => rpcAdmin<PedidoDetalle | null>("admin_pedido", { p_id: id });
export async function listarCategoriasAdmin(): Promise<{ id: number; nombre: string }[]> {
  const { supabase } = await exigirAdmin();
  const { data, error } = await supabase.from("categorias").select("id, nombre").order("orden");
  if (error) throw new Error(error.message);
  return data;
}
export type AjustesAdmin = { costo_envio: number; envio_gratis_desde: number; whatsapp: string; datos_bancarios: string };
export const obtenerAjustesAdmin = () => rpcAdmin<AjustesAdmin>("admin_ajustes");
export const obtenerGanancias = () => rpcAdmin<GananciaMes[]>("admin_ganancias");

export function fechaCorta(iso: string): string {
  return new Intl.DateTimeFormat("es-EC", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Guayaquil" }).format(new Date(iso));
}

export function nombreMes(iso: string): string {
  const t = new Intl.DateTimeFormat("es-EC", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Enlace para escribirle al cliente por WhatsApp (su número 09… pasa a 5939…). */
export function whatsappCliente(telefono: string, mensaje: string): string {
  return `https://wa.me/593${telefono.slice(1)}?text=${encodeURIComponent(mensaje)}`;
}
