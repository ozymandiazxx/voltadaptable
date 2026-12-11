"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Categoria, Filtros } from "@/lib/catalogo";

type Props = { filtros: Filtros; categorias: Categoria[]; tallas: string[]; total: number };

export function FiltrosCatalogo({ filtros, categorias, tallas, total }: Props) {
  const router = useRouter();
  const ruta = usePathname();
  const params = useSearchParams();
  const [cargando, startTransition] = useTransition();
  const [q, setQ] = useState(filtros.q);
  const [min, setMin] = useState(filtros.min?.toString() ?? "");
  const [max, setMax] = useState(filtros.max?.toString() ?? "");

  function aplicar(cambios: Record<string, string>) {
    const nuevos = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(cambios)) {
      if (v) nuevos.set(k, v);
      else nuevos.delete(k);
    }
    const qs = nuevos.toString();
    startTransition(() => router.replace(qs ? `${ruta}?${qs}` : ruta, { scroll: false }));
  }

  // Busca mientras escribes (con una pequeña pausa)
  useEffect(() => {
    if (q.trim() === filtros.q) return;
    const t = setTimeout(() => aplicar({ q: q.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const activos = [filtros.cat, filtros.talla, filtros.min, filtros.max, filtros.q].filter((x) => x !== "" && x !== null).length;

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">Buscar productos</span>
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-gris" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id="buscar"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar: Air Max, hoodie, Adidas…"
            maxLength={60}
            className="h-12 w-full rounded-full bg-humo pr-4 pl-12 outline-none focus:ring-2 focus:ring-tinta"
          />
        </label>
        <label className="shrink-0">
          <span className="sr-only">Ordenar por</span>
          <select
            value={filtros.orden}
            onChange={(e) => aplicar({ orden: e.target.value === "nuevos" ? "" : e.target.value })}
            className="h-12 rounded-full border border-linea bg-white px-4 text-sm font-medium"
          >
            <option value="nuevos">Más nuevos</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
            <option value="descuento">Mayor descuento</option>
          </select>
        </label>
      </div>

      {categorias.length > 0 && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
          <button type="button" className="chip" aria-pressed={!filtros.cat} onClick={() => aplicar({ cat: "" })}>
            Todo
          </button>
          {categorias.map((c) => (
            <button key={c.slug} type="button" className="chip" aria-pressed={filtros.cat === c.slug} onClick={() => aplicar({ cat: filtros.cat === c.slug ? "" : c.slug })}>
              {c.nombre}
            </button>
          ))}
        </div>
      )}

      <details className="group rounded-2xl border border-linea" open={Boolean(filtros.talla || filtros.min !== null || filtros.max !== null)}>
        <summary className="flex cursor-pointer items-center justify-between px-5 py-3.5 font-semibold">
          <span>Talla y precio</span>
          <span className="text-xl transition group-open:rotate-45" aria-hidden="true">+</span>
        </summary>
        <div className="space-y-5 px-5 pb-5">
          {tallas.length > 0 && (
            <fieldset>
              <legend className="mb-2 text-sm text-gris">Talla disponible</legend>
              <div className="flex flex-wrap gap-2">
                {tallas.map((t) => (
                  <button key={t} type="button" className="chip min-w-12 justify-center" aria-pressed={filtros.talla === t} onClick={() => aplicar({ talla: filtros.talla === t ? "" : t })}>
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <form
            className="flex flex-wrap items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              aplicar({ min: min.trim(), max: max.trim() });
            }}
          >
            <label className="text-sm text-gris">
              Desde ($)
              <input type="number" inputMode="numeric" min={0} value={min} onChange={(e) => setMin(e.target.value)} className="mt-1 block h-11 w-24 rounded-xl border border-linea px-3 text-tinta" />
            </label>
            <label className="text-sm text-gris">
              Hasta ($)
              <input type="number" inputMode="numeric" min={0} value={max} onChange={(e) => setMax(e.target.value)} className="mt-1 block h-11 w-24 rounded-xl border border-linea px-3 text-tinta" />
            </label>
            <button className="boton h-11 py-0">Aplicar</button>
          </form>
        </div>
      </details>

      <div className="flex items-center justify-between text-sm" aria-live="polite">
        <span className={cargando ? "text-gris" : ""}>{cargando ? "Buscando…" : `${total} ${total === 1 ? "producto" : "productos"}`}</span>
        {activos > 0 && (
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => {
              setQ("");
              setMin("");
              setMax("");
              startTransition(() => router.replace(ruta, { scroll: false }));
            }}
          >
            Quitar filtros
          </button>
        )}
      </div>
    </div>
  );
}
