import Link from "next/link";
import { TIENDA, dinero } from "@/lib/tienda";
import type { Categoria } from "@/lib/catalogo";
import { MenuMovil } from "@/components/MenuMovil";
import { BotonCarrito } from "@/components/Carrito";

export function Encabezado({ categorias, gratisDesde }: { categorias: Categoria[]; gratisDesde: number }) {
  const enlaces = [
    { href: "/catalogo", texto: "Todo" },
    ...categorias.map((c) => ({ href: `/catalogo?cat=${c.slug}`, texto: c.nombre })),
    { href: "/ofertas", texto: "Ofertas" },
  ];

  return (
    <>
      <div className="bg-tinta px-4 py-2 text-center text-xs font-medium text-white">
        100% originales · Envío gratis en compras mayores a {dinero(gratisDesde)}
      </div>
      <header className="sticky top-0 z-30 border-b border-linea bg-white/90 backdrop-blur-md">
        <div className="contenedor flex h-16 items-center justify-between gap-4">
          <MenuMovil enlaces={[...enlaces, { href: "/como-comprar", texto: "Cómo comprar" }]} />
          <Link href="/" className="titulo text-3xl tracking-wide md:text-[34px]" aria-label={`${TIENDA.nombre}, inicio`}>
            {TIENDA.nombre}
            <span className="text-volt [-webkit-text-stroke:1px_#111]">.</span>
          </Link>
          <nav aria-label="Principal" className="hidden items-center gap-7 text-[15px] font-semibold md:flex">
            {enlaces.map((e) => (
              <Link key={e.href} href={e.href} className="decoration-2 underline-offset-8 hover:underline">
                {e.texto}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-1">
            <Link href="/catalogo#buscar" aria-label="Buscar" className="grid size-10 place-items-center rounded-full hover:bg-humo">
              <svg viewBox="0 0 24 24" className="size-[22px]" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
              </svg>
            </Link>
            <BotonCarrito />
          </div>
        </div>
      </header>
    </>
  );
}
