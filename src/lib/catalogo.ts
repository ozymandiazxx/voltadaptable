import { cache } from "react";
import { supabasePublico, urlFoto } from "@/lib/supabase/publico";
import { compararTallas, type TipoTalla } from "@/lib/tallas";

export type Variante = { id: string; talla: string; stock: number };
export type Foto = { url: string; alt: string };
export type Categoria = { nombre: string; slug: string };

export type Producto = {
  id: string;
  slug: string;
  nombre: string;
  marca: string;
  genero: string;
  descripcion: string;
  precio: number;
  precioAntes: number | null;
  tipoTalla: TipoTalla;
  destacado: boolean;
  creadoEn: string;
  categoria: Categoria;
  variantes: Variante[];
  fotos: Foto[];
  disponible: boolean;
};

export type Ajustes = {
  costoEnvio: number;
  envioGratisDesde: number;
  whatsapp: string;
  datosBancarios: string;
};

type Fila = {
  id: string; slug: string; nombre: string; marca: string; genero: string; descripcion: string;
  precio: number | string; precio_antes: number | string | null; tipo_talla: TipoTalla; destacado: boolean; creado_en: string;
  categoria: Categoria | null;
  variantes: { id: string; talla: string; stock: number; orden: number }[];
  fotos: { ruta: string; alt: string; orden: number }[];
};

const CAMPOS =
  "id, slug, nombre, marca, genero, descripcion, precio, precio_antes, tipo_talla, destacado, creado_en," +
  " categoria:categorias(nombre, slug), variantes(id, talla, stock, orden), fotos(ruta, alt, orden)";

function convertir(f: Fila): Producto {
  const variantes = [...f.variantes]
    .sort((a, b) => a.orden - b.orden || compararTallas(a.talla, b.talla))
    .map(({ id, talla, stock }) => ({ id, talla, stock }));
  return {
    id: f.id,
    slug: f.slug,
    nombre: f.nombre,
    marca: f.marca,
    genero: f.genero,
    descripcion: f.descripcion,
    precio: Number(f.precio),
    precioAntes: f.precio_antes === null ? null : Number(f.precio_antes),
    tipoTalla: f.tipo_talla,
    destacado: f.destacado,
    creadoEn: f.creado_en,
    categoria: f.categoria ?? { nombre: "Otros", slug: "otros" },
    variantes,
    fotos: [...f.fotos].sort((a, b) => a.orden - b.orden).map((x) => ({ url: urlFoto(x.ruta), alt: x.alt || f.nombre })),
    disponible: variantes.some((v) => v.stock > 0),
  };
}

/** Todos los productos visibles. El catálogo de una tienda pequeña cabe sin problema en una sola consulta. */
export const listarProductos = cache(async (): Promise<Producto[]> => {
  const { data, error } = await supabasePublico()
    .from("productos")
    .select(CAMPOS)
    .eq("visible", true)
    .order("creado_en", { ascending: false });
  if (error) throw new Error("No se pudo cargar el catálogo: " + error.message);
  return (data as unknown as Fila[]).map(convertir);
});

export const obtenerProducto = cache(async (slug: string): Promise<Producto | null> => {
  if (!/^[a-z0-9-]{1,140}$/.test(slug)) return null;
  const { data, error } = await supabasePublico()
    .from("productos")
    .select(CAMPOS)
    .eq("slug", slug)
    .eq("visible", true)
    .maybeSingle();
  if (error) throw new Error("No se pudo cargar el producto: " + error.message);
  return data ? convertir(data as unknown as Fila) : null;
});

export const listarCategorias = cache(async (): Promise<Categoria[]> => {
  const { data, error } = await supabasePublico().from("categorias").select("nombre, slug").order("orden");
  if (error) throw new Error("No se pudieron cargar las categorías: " + error.message);
  return data;
});

export const obtenerAjustes = cache(async (): Promise<Ajustes> => {
  const { data, error } = await supabasePublico()
    .from("ajustes")
    .select("costo_envio, envio_gratis_desde, whatsapp, datos_bancarios")
    .maybeSingle();
  if (error) throw new Error("No se pudieron cargar los ajustes: " + error.message);
  return {
    costoEnvio: Number(data?.costo_envio ?? 6),
    envioGratisDesde: Number(data?.envio_gratis_desde ?? 120),
    whatsapp: data?.whatsapp ?? "",
    datosBancarios: data?.datos_bancarios ?? "",
  };
});

// ---------- Filtros del catálogo ---------------------------------------

export type Filtros = {
  q: string;
  cat: string;
  talla: string;
  min: number | null;
  max: number | null;
  orden: "nuevos" | "precio-asc" | "precio-desc" | "descuento";
  ofertas: boolean;
};

type Params = Record<string, string | string[] | undefined>;

function texto(v: string | string[] | undefined, max = 60): string {
  return (Array.isArray(v) ? v[0] : v ?? "").trim().slice(0, max);
}
function numero(v: string | string[] | undefined): number | null {
  const n = Number(texto(v, 8));
  return texto(v) !== "" && Number.isFinite(n) && n >= 0 ? n : null;
}

export function leerFiltros(p: Params, ofertas = false): Filtros {
  const orden = texto(p.orden);
  return {
    q: texto(p.q),
    cat: texto(p.cat),
    talla: texto(p.talla, 10),
    min: numero(p.min),
    max: numero(p.max),
    orden: (["precio-asc", "precio-desc", "descuento"] as const).find((o) => o === orden) ?? "nuevos",
    ofertas,
  };
}

const normalizar = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function filtrar(productos: Producto[], f: Filtros): Producto[] {
  const palabras = normalizar(f.q).split(/\s+/).filter(Boolean);
  const lista = productos.filter((p) => {
    if (f.ofertas && !(p.precioAntes && p.precioAntes > p.precio)) return false;
    if (f.cat && p.categoria.slug !== f.cat) return false;
    if (f.talla && !p.variantes.some((v) => v.talla === f.talla && v.stock > 0)) return false;
    if (f.min !== null && p.precio < f.min) return false;
    if (f.max !== null && p.precio > f.max) return false;
    if (palabras.length) {
      const pajar = normalizar(`${p.nombre} ${p.marca} ${p.categoria.nombre} ${p.genero}`);
      if (!palabras.every((w) => pajar.includes(w))) return false;
    }
    return true;
  });
  const desc = (p: Producto) => (p.precioAntes ? 1 - p.precio / p.precioAntes : 0);
  const orden: Record<Filtros["orden"], (a: Producto, b: Producto) => number> = {
    nuevos: (a, b) => b.creadoEn.localeCompare(a.creadoEn),
    "precio-asc": (a, b) => a.precio - b.precio,
    "precio-desc": (a, b) => b.precio - a.precio,
    descuento: (a, b) => desc(b) - desc(a),
  };
  // Los agotados siempre al final
  return lista.sort((a, b) => Number(b.disponible) - Number(a.disponible) || orden[f.orden](a, b));
}

export function tallasDisponibles(productos: Producto[]): string[] {
  const set = new Set<string>();
  for (const p of productos) for (const v of p.variantes) if (v.stock > 0) set.add(v.talla);
  return [...set].sort(compararTallas);
}
