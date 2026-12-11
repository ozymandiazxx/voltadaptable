"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { exigirAdmin, supabaseSesion } from "@/lib/supabase/sesion";
import { crearSlug } from "@/lib/slug";

export type Resultado = { ok: true; id?: string } | { ok: false; error: string };

const fallo = (e: unknown): Resultado => ({ ok: false, error: e instanceof Error ? e.message : "Ocurrió un error" });

// ---------- Sesión --------------------------------------------------------

export async function iniciarSesion(_: unknown, datos: FormData): Promise<{ error: string } | undefined> {
  const email = String(datos.get("email") ?? "").trim().slice(0, 120);
  const password = String(datos.get("password") ?? "").slice(0, 200);
  if (!email || !password) return { error: "Escribe tu correo y contraseña." };

  const supabase = await supabaseSesion();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (esAdmin !== true) {
    await supabase.auth.signOut();
    return { error: "Esta cuenta no tiene permiso de administrador." };
  }
  redirect("/admin");
}

export async function cerrarSesion() {
  const supabase = await supabaseSesion();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

// ---------- Productos -----------------------------------------------------

const RUTA_FOTO = /^(\/ejemplos\/[a-z0-9-]+\.svg|[0-9a-f-]{36}\.(webp|jpg|png))$/;

const esquemaProducto = z
  .object({
    id: z.uuid().optional(),
    nombre: z.string().trim().min(2, "Escribe el nombre").max(120),
    marca: z.string().trim().max(40),
    categoria_id: z.number().int().positive("Elige una categoría"),
    genero: z.enum(["Hombre", "Mujer", "Unisex", "Niños"]),
    descripcion: z.string().trim().max(2000),
    precio: z.number().positive("El precio debe ser mayor a 0").max(10000),
    precio_antes: z.number().positive().max(10000).nullable(),
    costo: z.number().min(0, "El costo no puede ser negativo").max(10000),
    tipo_talla: z.enum(["calzado", "ropa", "unica"]),
    destacado: z.boolean(),
    visible: z.boolean(),
    variantes: z
      .array(z.object({ talla: z.string().trim().min(1, "Talla vacía").max(10), stock: z.number().int().min(0).max(999) }))
      .min(1, "Agrega al menos una talla")
      .max(30),
    fotos: z.array(z.string().regex(RUTA_FOTO, "Foto no válida")).max(10, "Máximo 10 fotos"),
  })
  .refine((p) => p.precio_antes === null || p.precio_antes > p.precio, { message: "El precio anterior debe ser mayor al precio actual", path: ["precio_antes"] })
  .refine((p) => new Set(p.variantes.map((v) => v.talla.toLowerCase())).size === p.variantes.length, { message: "Hay tallas repetidas", path: ["variantes"] });

export type DatosProducto = z.input<typeof esquemaProducto>;

export async function guardarProducto(datos: DatosProducto): Promise<Resultado> {
  const r = esquemaProducto.safeParse(datos);
  if (!r.success) return { ok: false, error: r.error.issues[0]?.message ?? "Datos no válidos" };
  try {
    const { supabase } = await exigirAdmin();
    const { data, error } = await supabase.rpc("admin_guardar_producto", { p: { ...r.data, slug: crearSlug(r.data.nombre) } });
    if (error) throw new Error(error.message);
    const res = data as { id: string; fotos_borradas: string[] };
    // Borra del almacenamiento las fotos que quitaste (las de ejemplo no están ahí)
    const archivos = res.fotos_borradas.filter((f) => !f.startsWith("/"));
    if (archivos.length) await supabase.storage.from("productos").remove(archivos);
    return { ok: true, id: res.id };
  } catch (e) {
    return fallo(e);
  }
}

export async function cambiarVisibilidad(id: string, visible: boolean): Promise<Resultado> {
  try {
    const { supabase } = await exigirAdmin();
    const { error } = await supabase.rpc("admin_visibilidad", { p_id: z.uuid().parse(id), p_visible: visible });
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (e) {
    return fallo(e);
  }
}

export async function borrarProducto(id: string): Promise<Resultado> {
  try {
    const { supabase } = await exigirAdmin();
    const { data, error } = await supabase.rpc("admin_borrar_producto", { p_id: z.uuid().parse(id) });
    if (error) throw new Error(error.message);
    const archivos = ((data as string[]) ?? []).filter((f) => !f.startsWith("/"));
    if (archivos.length) await supabase.storage.from("productos").remove(archivos);
  } catch (e) {
    return fallo(e);
  }
  redirect("/admin/productos");
}

export async function crearCategoria(nombre: string): Promise<Resultado> {
  const limpio = nombre.trim().replace(/\s+/g, " ").slice(0, 40);
  if (limpio.length < 2) return { ok: false, error: "Nombre de categoría muy corto" };
  try {
    const { supabase } = await exigirAdmin();
    const { data, error } = await supabase.rpc("admin_crear_categoria", { p_nombre: limpio, p_slug: crearSlug(limpio) });
    if (error) throw new Error(error.message);
    return { ok: true, id: String(data) };
  } catch (e) {
    return fallo(e);
  }
}

// ---------- Pedidos -------------------------------------------------------

const esquemaEstado = z.enum(["nuevo", "confirmado", "pagado", "entregado", "cancelado"]);

export async function cambiarEstado(id: string, estado: string): Promise<Resultado> {
  try {
    const { supabase } = await exigirAdmin();
    const { error } = await supabase.rpc("cambiar_estado_pedido", { p_pedido: z.uuid().parse(id), p_estado: esquemaEstado.parse(estado) });
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (e) {
    return fallo(e);
  }
}

export async function guardarNota(id: string, nota: string, referenciaPago: string): Promise<Resultado> {
  try {
    const { supabase } = await exigirAdmin();
    const { error } = await supabase.rpc("admin_nota_pedido", {
      p_id: z.uuid().parse(id),
      p_nota: nota.trim().slice(0, 1000),
      p_referencia_pago: referenciaPago.trim().slice(0, 100),
    });
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (e) {
    return fallo(e);
  }
}

// ---------- Ajustes -------------------------------------------------------

const esquemaAjustes = z.object({
  costo_envio: z.number().min(0).max(100),
  envio_gratis_desde: z.number().min(0).max(10000),
  whatsapp: z
    .string()
    .transform((t) => t.replace(/\D/g, ""))
    .transform((t) => (/^09\d{8}$/.test(t) ? "593" + t.slice(1) : t))
    .pipe(z.string().regex(/^(593\d{9})?$/, "El WhatsApp debe ser un celular de Ecuador, por ejemplo 0991234567")),
  datos_bancarios: z.string().trim().max(1000),
});

export async function guardarAjustes(datos: z.input<typeof esquemaAjustes>): Promise<Resultado> {
  const r = esquemaAjustes.safeParse(datos);
  if (!r.success) return { ok: false, error: r.error.issues[0]?.message ?? "Datos no válidos" };
  try {
    const { supabase } = await exigirAdmin();
    const { error } = await supabase.rpc("admin_guardar_ajustes", { p: r.data });
    if (error) throw new Error(error.message);
    return { ok: true };
  } catch (e) {
    return fallo(e);
  }
}
