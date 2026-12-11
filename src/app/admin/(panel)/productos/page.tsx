import type { Metadata } from "next";
import Link from "next/link";
import { InterruptorVisible } from "@/components/admin/InterruptorVisible";
import { listarProductosAdmin } from "@/lib/admin";
import { urlFoto } from "@/lib/supabase/publico";
import { dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Productos" };

const FILTROS = [
  { valor: "", texto: "Todos" },
  { valor: "agotados", texto: "Agotados" },
  { valor: "ocultos", texto: "Ocultos" },
  { valor: "ofertas", texto: "En oferta" },
];

export default async function Productos({ searchParams }: PageProps<"/admin/productos">) {
  const sp = await searchParams;
  const filtro = typeof sp.filtro === "string" ? sp.filtro : "";
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase().slice(0, 60) : "";
  const todos = await listarProductosAdmin();
  const productos = todos.filter((p) => {
    if (filtro === "agotados" && p.stock > 0) return false;
    if (filtro === "ocultos" && p.visible) return false;
    if (filtro === "ofertas" && !p.precio_antes) return false;
    if (q && !`${p.nombre} ${p.marca} ${p.categoria}`.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="titulo text-5xl">Productos</h1>
        <Link href="/admin/productos/nuevo" className="boton py-2.5">+ Nuevo</Link>
      </div>

      <form className="mb-3">
        {filtro && <input type="hidden" name="filtro" value={filtro} />}
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Buscar producto…"
          className="h-11 w-full rounded-full border border-linea bg-white px-4 outline-none focus:border-tinta"
        />
      </form>
      <nav aria-label="Filtrar" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none]">
        {FILTROS.map((f) => (
          <Link key={f.valor} href={f.valor ? `/admin/productos?filtro=${f.valor}` : "/admin/productos"} aria-current={filtro === f.valor} className="chip bg-white">
            {f.texto}
          </Link>
        ))}
      </nav>

      <p className="mb-2 text-sm text-gris">{productos.length} de {todos.length} productos</p>
      <ul className="space-y-2">
        {productos.map((p) => {
          const ganancia = Number(p.precio) - Number(p.costo);
          return (
            <li key={p.id} className={`flex gap-3 rounded-2xl bg-white p-3 ${p.visible ? "" : "opacity-60"}`}>
              <Link href={`/admin/productos/${p.id}`} className="size-20 shrink-0 overflow-hidden rounded-xl bg-humo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.foto && <img src={urlFoto(p.foto)} alt="" className="size-full object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/admin/productos/${p.id}`} className="font-semibold leading-snug hover:underline">
                    {p.nombre}
                  </Link>
                  <InterruptorVisible id={p.id} visible={p.visible} />
                </div>
                <p className="text-sm">
                  <strong>{dinero(Number(p.precio))}</strong>
                  {p.precio_antes && <s className="ml-1.5 text-gris">{dinero(Number(p.precio_antes))}</s>}
                  <span className="ml-2 text-xs text-gris">costo {dinero(Number(p.costo))} · </span>
                  <span className={`text-xs font-semibold ${ganancia > 0 ? "text-emerald-700" : "text-alerta"}`}>gana {dinero(ganancia)}</span>
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {p.tallas.map((t) => (
                    <span key={t.talla} className={`rounded-md px-1.5 py-0.5 text-xs font-medium ${t.stock > 0 ? "bg-humo" : "bg-alerta/10 text-alerta line-through"}`}>
                      {t.talla}
                      {t.stock > 0 && <sup className="ml-0.5 text-gris">{t.stock}</sup>}
                    </span>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
