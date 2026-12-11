"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { carrito, useCarrito, type ItemCarrito } from "@/lib/carrito";
import { dinero } from "@/lib/tienda";

export function BotonCarrito() {
  const { unidades, listo } = useCarrito();
  return (
    <button
      type="button"
      onClick={carrito.abrir}
      aria-label={`Abrir carrito, ${unidades} ${unidades === 1 ? "producto" : "productos"}`}
      className="relative grid size-10 place-items-center rounded-full hover:bg-humo"
    >
      <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M6 7h12l1 13H5L6 7Z" /><path d="M9 7V6a3 3 0 0 1 6 0v1" />
      </svg>
      {listo && unidades > 0 && (
        <span key={unidades} className="animate-entrar absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-volt px-1 text-[11px] font-bold text-tinta ring-2 ring-white">
          {unidades}
        </span>
      )}
    </button>
  );
}

export function SelectorCantidad({ item }: { item: Pick<ItemCarrito, "varianteId" | "cantidad" | "maximo" | "nombre"> }) {
  const max = Math.min(item.maximo, 10);
  return (
    <div className="inline-flex h-9 items-center rounded-full border border-linea">
      <button
        type="button"
        aria-label={`Quitar una unidad de ${item.nombre}`}
        disabled={item.cantidad <= 1}
        onClick={() => carrito.cambiarCantidad(item.varianteId, item.cantidad - 1)}
        className="grid size-9 place-items-center text-lg disabled:opacity-30"
      >
        −
      </button>
      <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{item.cantidad}</span>
      <button
        type="button"
        aria-label={`Agregar una unidad de ${item.nombre}`}
        disabled={item.cantidad >= max}
        onClick={() => carrito.cambiarCantidad(item.varianteId, item.cantidad + 1)}
        className="grid size-9 place-items-center text-lg disabled:opacity-30"
      >
        +
      </button>
    </div>
  );
}

export function PanelCarrito({ costoEnvio, gratisDesde }: { costoEnvio: number; gratisDesde: number }) {
  const { items, abierto, subtotal } = useCarrito();
  const ref = useRef<HTMLDialogElement>(null);
  const ruta = usePathname();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (abierto && !d.open) d.showModal();
    if (!abierto && d.open) d.close();
  }, [abierto]);

  // Cierra al navegar a otra página
  useEffect(() => carrito.cerrar(), [ruta]);

  const gratis = subtotal > gratisDesde;
  const falta = gratisDesde - subtotal;
  const progreso = Math.min(100, (subtotal / gratisDesde) * 100);

  return (
    <dialog
      ref={ref}
      onClose={carrito.cerrar}
      onClick={(e) => e.target === ref.current && carrito.cerrar()}
      aria-labelledby="titulo-carrito"
      className="ml-auto mr-0 h-dvh max-h-dvh w-full max-w-md bg-white p-0 backdrop:bg-black/50 open:animate-deslizar"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-linea px-5 py-4">
          <h2 id="titulo-carrito" className="titulo text-3xl">Tu carrito</h2>
          <button type="button" onClick={carrito.cerrar} aria-label="Cerrar carrito" className="grid size-10 place-items-center rounded-full text-3xl leading-none hover:bg-humo">
            ×
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="titulo text-4xl">Está vacío</p>
            <p className="text-gris">Elige tus favoritos en el catálogo.</p>
            <Link href="/catalogo" className="boton">Ver catálogo</Link>
          </div>
        ) : (
          <>
            <div className="border-b border-linea px-5 py-3 text-sm">
              {!gratis ? (
                <p>Agrega <strong>más de {dinero(falta)}</strong> y tu <strong>envío es gratis</strong></p>
              ) : (
                <p className="font-semibold">¡Tienes envío gratis! 🎉</p>
              )}
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-humo">
                <div className="h-full rounded-full bg-tinta transition-all duration-500" style={{ width: `${progreso}%` }} />
              </div>
            </div>
            <ul className="flex-1 divide-y divide-linea overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.varianteId} className="flex gap-4 py-4">
                  <Link href={`/producto/${i.slug}`} className="size-24 shrink-0 overflow-hidden bg-humo">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {i.foto && <img src={i.foto} alt="" className="size-full object-cover" />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-2">
                      <Link href={`/producto/${i.slug}`} className="font-semibold leading-snug">{i.nombre}</Link>
                      <span className="font-semibold whitespace-nowrap">{dinero(i.precio * i.cantidad)}</span>
                    </div>
                    <p className="text-sm text-gris">{i.talla === "Única" ? "Talla única" : `Talla ${i.talla}`}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <SelectorCantidad item={i} />
                      <button type="button" onClick={() => carrito.quitar(i.varianteId)} className="text-sm text-gris underline underline-offset-2 hover:text-tinta">
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-linea px-5 py-5">
              <div className="flex justify-between text-sm">
                <span>Envío</span>
                <span>{gratis ? "Gratis" : dinero(costoEnvio)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total estimado</span>
                <span>{dinero(subtotal + (gratis ? 0 : costoEnvio))}</span>
              </div>
              <Link href="/pedido" className="boton w-full py-4 text-base">
                Continuar con el pedido
              </Link>
              <button type="button" onClick={carrito.cerrar} className="w-full py-1 text-sm font-semibold underline underline-offset-4">
                Seguir comprando
              </button>
            </div>
          </>
        )}
      </div>
    </dialog>
  );
}
