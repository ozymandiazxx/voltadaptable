"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { borrarProducto, crearCategoria, guardarProducto, type DatosProducto } from "@/app/admin/acciones";
import { SubirFotos } from "@/components/admin/SubirFotos";
import { urlFoto } from "@/lib/supabase/publico";
import type { TipoTalla } from "@/lib/tallas";
import { dinero } from "@/lib/tienda";

type Categoria = { id: number; nombre: string };
type Inicial = {
  id?: string; slug?: string; nombre: string; marca: string; categoria_id: number; genero: string; descripcion: string;
  precio: number | null; precio_antes: number | null; costo: number | null; tipo_talla: TipoTalla; destacado: boolean; visible: boolean;
  variantes: { talla: string; stock: number }[]; fotos: string[];
};

const TALLAS_SUGERIDAS: Record<TipoTalla, string[]> = {
  calzado: ["36", "37", "38", "39", "40", "41", "42", "43", "44", "45"],
  ropa: ["XS", "S", "M", "L", "XL", "XXL"],
  unica: ["Única"],
};

const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(",", ".")));

export function FormularioProducto({ inicial, categorias: categoriasIniciales }: { inicial: Inicial; categorias: Categoria[] }) {
  const router = useRouter();
  const [p, setP] = useState(inicial);
  const [categorias, setCategorias] = useState(categoriasIniciales);
  const [precio, setPrecio] = useState(inicial.precio?.toString() ?? "");
  const [antes, setAntes] = useState(inicial.precio_antes?.toString() ?? "");
  const [costo, setCosto] = useState(inicial.costo?.toString() ?? "");
  const [nuevaTalla, setNuevaTalla] = useState("");
  const [error, setError] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [cargando, startTransition] = useTransition();
  const cambiar = <K extends keyof Inicial>(k: K, v: Inicial[K]) => {
    setP((x) => ({ ...x, [k]: v }));
    setGuardado(false);
  };

  const pv = num(precio), pc = num(costo);
  const ganancia = pv !== null && pc !== null ? pv - pc : null;

  function cambiarTipo(tipo: TipoTalla) {
    const tieneStock = p.variantes.some((v) => v.stock > 0);
    if (tieneStock && !confirm("Cambiar el tipo de talla reemplaza las tallas actuales. ¿Continuar?")) return;
    cambiar("tipo_talla", tipo);
    cambiar("variantes", tipo === "unica" ? [{ talla: "Única", stock: 1 }] : []);
  }

  function agregarTalla(talla: string) {
    const t = talla.trim().toUpperCase().slice(0, 10);
    if (!t || p.variantes.some((v) => v.talla.toUpperCase() === t)) return;
    cambiar("variantes", [...p.variantes, { talla: t === "ÚNICA" ? "Única" : t, stock: 1 }]);
    setNuevaTalla("");
  }

  function nuevaCategoria() {
    const nombre = prompt("Nombre de la nueva categoría:");
    if (!nombre) return;
    startTransition(async () => {
      const r = await crearCategoria(nombre);
      if (!r.ok) return setError(r.error);
      const id = Number(r.id);
      setCategorias((c) => (c.some((x) => x.id === id) ? c : [...c, { id, nombre: nombre.trim() }]));
      cambiar("categoria_id", id);
    });
  }

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pv === null) return setError("Escribe el precio de venta");
    const datos: DatosProducto = {
      ...(p.id ? { id: p.id } : {}),
      nombre: p.nombre,
      marca: p.marca,
      categoria_id: p.categoria_id,
      genero: p.genero as DatosProducto["genero"],
      descripcion: p.descripcion,
      precio: pv,
      precio_antes: num(antes),
      costo: pc ?? 0,
      tipo_talla: p.tipo_talla,
      destacado: p.destacado,
      visible: p.visible,
      variantes: p.variantes,
      fotos: p.fotos,
    };
    startTransition(async () => {
      const r = await guardarProducto(datos);
      if (!r.ok) return setError(r.error);
      setGuardado(true);
      if (!p.id) router.replace(`/admin/productos/${r.id}?creado=1`);
      else router.refresh();
    });
  }

  function borrar() {
    if (!p.id || !confirm(`¿Borrar "${p.nombre}" para siempre? Los pedidos anteriores conservan sus datos.\n\nSi solo quieres que no se vea en la tienda, usa "Visible" en lugar de borrar.`)) return;
    startTransition(async () => {
      const r = await borrarProducto(p.id!);
      if (r && !r.ok) setError(r.error);
    });
  }

  const caja = "rounded-2xl bg-white p-5 space-y-4";
  const etiqueta = "mb-1.5 block text-sm font-semibold";
  const campo = "h-12 w-full rounded-xl border border-linea px-4 outline-none focus:border-tinta";

  return (
    <form onSubmit={guardar} className="space-y-5 pb-24">
      <section className={caja}>
        <h2 className="font-semibold">Fotos</h2>
        <SubirFotos fotos={p.fotos} onChange={(f) => cambiar("fotos", f)} urlFoto={urlFoto} />
      </section>

      <section className={caja}>
        <h2 className="font-semibold">Información</h2>
        <label className="block">
          <span className={etiqueta}>Nombre del producto</span>
          <input value={p.nombre} onChange={(e) => cambiar("nombre", e.target.value)} required maxLength={120} placeholder="Ej: Nike Air Max 90" className={campo} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className={etiqueta}>Marca</span>
            <input value={p.marca} onChange={(e) => cambiar("marca", e.target.value)} maxLength={40} placeholder="Nike" className={campo} list="marcas" />
            <datalist id="marcas">
              {["Nike", "Adidas", "Puma", "New Balance", "Reebok", "Under Armour", "Converse", "Vans"].map((m) => <option key={m} value={m} />)}
            </datalist>
          </label>
          <label className="block">
            <span className={etiqueta}>Para</span>
            <select value={p.genero} onChange={(e) => cambiar("genero", e.target.value)} className={`${campo} bg-white`}>
              {["Hombre", "Mujer", "Unisex", "Niños"].map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
        </div>
        <div>
          <span className={etiqueta}>Categoría</span>
          <div className="flex gap-2">
            <select value={p.categoria_id} onChange={(e) => cambiar("categoria_id", Number(e.target.value))} className={`${campo} bg-white`}>
              <option value={0} disabled>Elige…</option>
              {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
            </select>
            <button type="button" onClick={nuevaCategoria} className="shrink-0 rounded-xl border border-linea px-3 text-sm font-semibold hover:border-tinta">+ Nueva</button>
          </div>
        </div>
        <label className="block">
          <span className={etiqueta}>Descripción</span>
          <textarea value={p.descripcion} onChange={(e) => cambiar("descripcion", e.target.value)} rows={4} maxLength={2000} placeholder="Materiales, estado (nuevo con caja), detalles…" className="w-full rounded-xl border border-linea px-4 py-3 outline-none focus:border-tinta" />
        </label>
      </section>

      <section className={caja}>
        <h2 className="font-semibold">Precio y ganancia</h2>
        <div className="grid grid-cols-3 gap-3">
          <label className="block">
            <span className={etiqueta}>Precio venta</span>
            <input value={precio} onChange={(e) => { setPrecio(e.target.value); setGuardado(false); }} inputMode="decimal" required placeholder="89" className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Precio antes</span>
            <input value={antes} onChange={(e) => { setAntes(e.target.value); setGuardado(false); }} inputMode="decimal" placeholder="Opcional" className={campo} />
          </label>
          <label className="block">
            <span className={etiqueta}>Tu costo</span>
            <input value={costo} onChange={(e) => { setCosto(e.target.value); setGuardado(false); }} inputMode="decimal" placeholder="55" className={campo} />
          </label>
        </div>
        <p className="text-sm text-gris">
          &quot;Precio antes&quot; muestra el producto como oferta (tachado). El costo <strong className="text-tinta">solo lo ves tú</strong>.
        </p>
        {ganancia !== null && pv !== null && (
          <p className={`rounded-xl p-3 text-sm font-semibold ${ganancia > 0 ? "bg-emerald-50 text-emerald-800" : "bg-alerta/10 text-alerta"}`}>
            Ganas {dinero(ganancia)} por unidad{pv > 0 && ` (${Math.round((ganancia / pv) * 100)}% del precio)`}
          </p>
        )}
      </section>

      <section className={caja}>
        <h2 className="font-semibold">Tallas y stock</h2>
        <div className="flex gap-2">
          {(["calzado", "ropa", "unica"] as const).map((t) => (
            <button key={t} type="button" aria-pressed={p.tipo_talla === t} onClick={() => p.tipo_talla !== t && cambiarTipo(t)} className="chip">
              {t === "calzado" ? "Calzado" : t === "ropa" ? "Ropa" : "Talla única"}
            </button>
          ))}
        </div>
        {p.variantes.length > 0 && (
          <ul className="divide-y divide-linea rounded-xl border border-linea">
            {p.variantes.map((v, i) => (
              <li key={v.talla} className="flex items-center justify-between gap-3 px-4 py-2">
                <span className="w-16 font-semibold">{v.talla}</span>
                <div className="flex items-center rounded-full border border-linea">
                  <button type="button" aria-label={`Menos stock talla ${v.talla}`} onClick={() => cambiar("variantes", p.variantes.map((x, j) => (j === i ? { ...x, stock: Math.max(0, x.stock - 1) } : x)))} className="grid size-10 place-items-center text-xl">−</button>
                  <input
                    aria-label={`Stock talla ${v.talla}`}
                    value={v.stock}
                    inputMode="numeric"
                    onChange={(e) => cambiar("variantes", p.variantes.map((x, j) => (j === i ? { ...x, stock: Math.max(0, Math.min(999, parseInt(e.target.value) || 0)) } : x)))}
                    className="w-10 text-center font-semibold outline-none"
                  />
                  <button type="button" aria-label={`Más stock talla ${v.talla}`} onClick={() => cambiar("variantes", p.variantes.map((x, j) => (j === i ? { ...x, stock: Math.min(999, x.stock + 1) } : x)))} className="grid size-10 place-items-center text-xl">+</button>
                </div>
                <button type="button" onClick={() => cambiar("variantes", p.variantes.filter((_, j) => j !== i))} aria-label={`Quitar talla ${v.talla}`} className="text-sm text-gris underline">
                  Quitar
                </button>
              </li>
            ))}
          </ul>
        )}
        {p.tipo_talla !== "unica" && (
          <div>
            <p className="mb-2 text-sm text-gris">Toca para agregar una talla:</p>
            <div className="flex flex-wrap gap-2">
              {TALLAS_SUGERIDAS[p.tipo_talla]
                .filter((t) => !p.variantes.some((v) => v.talla === t))
                .map((t) => (
                  <button key={t} type="button" onClick={() => agregarTalla(t)} className="chip min-w-12 justify-center">+ {t}</button>
                ))}
            </div>
            <div className="mt-3 flex gap-2">
              <input value={nuevaTalla} onChange={(e) => setNuevaTalla(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), agregarTalla(nuevaTalla))} placeholder="Otra talla (ej: 40.5)" maxLength={10} className="h-11 min-w-0 flex-1 rounded-xl border border-linea px-3" />
              <button type="button" onClick={() => agregarTalla(nuevaTalla)} className="rounded-xl border border-linea px-4 text-sm font-semibold">Agregar</button>
            </div>
          </div>
        )}
        <p className="text-xs text-gris">El stock baja solo cuando confirmas un pedido y vuelve si lo cancelas.</p>
      </section>

      <section className={caja}>
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block font-semibold">Visible en la tienda</span>
            <span className="text-sm text-gris">Desactívalo para ocultarlo sin borrarlo.</span>
          </span>
          <input type="checkbox" checked={p.visible} onChange={(e) => cambiar("visible", e.target.checked)} className="size-6 accent-tinta" />
        </label>
        <label className="flex items-center justify-between gap-4">
          <span>
            <span className="block font-semibold">Destacado</span>
            <span className="text-sm text-gris">Aparece en &quot;Lo más buscado&quot; de la portada.</span>
          </span>
          <input type="checkbox" checked={p.destacado} onChange={(e) => cambiar("destacado", e.target.checked)} className="size-6 accent-tinta" />
        </label>
      </section>

      {p.id && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 text-sm">
          {p.slug && <Link href={`/producto/${p.slug}`} target="_blank" className="underline underline-offset-4">Ver en la tienda ↗</Link>}
          <button type="button" onClick={borrar} className="text-alerta underline underline-offset-4">Borrar producto</button>
        </div>
      )}

      {/* Barra fija con el botón de guardar, siempre a mano en el celular */}
      <div className="fixed inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 border-t border-linea bg-white/95 p-3 backdrop-blur md:bottom-0">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <p role="status" className={`flex-1 text-sm font-medium ${error ? "text-alerta" : "text-emerald-700"}`}>
            {error || (guardado ? "✓ Guardado" : "")}
          </p>
          <button disabled={cargando} className="boton px-8 py-3">
            {cargando ? "Guardando…" : p.id ? "Guardar cambios" : "Crear producto"}
          </button>
        </div>
      </div>
    </form>
  );
}
