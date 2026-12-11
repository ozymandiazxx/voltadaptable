import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Galeria } from "@/components/Galeria";
import { Precio } from "@/components/Precio";
import { SelectorTalla } from "@/components/SelectorTalla";
import { GrillaProductos } from "@/components/TarjetaProducto";
import { listarProductos, obtenerAjustes, obtenerProducto } from "@/lib/catalogo";
import { TIENDA, descuento, dinero } from "@/lib/tienda";

export async function generateMetadata({ params }: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const p = await obtenerProducto((await params).slug);
  if (!p) return { title: "Producto no encontrado" };
  return {
    title: p.nombre,
    description: `${p.nombre} original · ${dinero(p.precio)}. ${p.descripcion.slice(0, 120)}`,
    openGraph: { images: p.fotos[0] && !p.fotos[0].url.endsWith(".svg") ? [p.fotos[0].url] : [] },
  };
}

export default async function PaginaProducto({ params }: PageProps<"/producto/[slug]">) {
  const { slug } = await params;
  const [p, ajustes, todos] = await Promise.all([obtenerProducto(slug), obtenerAjustes(), listarProductos()]);
  if (!p) notFound();

  const off = descuento(p.precio, p.precioAntes);
  const relacionados = todos.filter((x) => x.id !== p.id && x.disponible && x.categoria.slug === p.categoria.slug).slice(0, 4);

  return (
    <>
      <div className="contenedor pt-4 pb-14 md:pt-8">
        <nav aria-label="Ruta" className="mb-4 text-sm text-gris">
          <Link href="/catalogo" className="hover:text-tinta">Catálogo</Link>
          <span className="mx-2">/</span>
          <Link href={`/catalogo?cat=${p.categoria.slug}`} className="hover:text-tinta">{p.categoria.nombre}</Link>
        </nav>

        <div className="grid gap-8 md:grid-cols-[1.25fr_1fr] md:gap-12 lg:gap-16">
          <div className="-mx-4 md:mx-0">
            <Galeria fotos={p.fotos} nombre={p.nombre} />
          </div>

          <div className="animate-entrar">
            <p className="text-sm font-semibold tracking-wide text-gris uppercase">
              {p.marca && `${p.marca} · `}{p.genero}
            </p>
            <h1 className="titulo mt-2 text-5xl md:text-6xl">{p.nombre}</h1>
            <div className="mt-4 flex items-center gap-3">
              <Precio precio={p.precio} antes={p.precioAntes} grande />
              {off && <span className="bg-volt px-2.5 py-1 text-sm font-bold">−{off}%</span>}
            </div>

            <div className="mt-8">
              <SelectorTalla
                producto={{ slug: p.slug, nombre: p.nombre, precio: p.precio, foto: p.fotos[0]?.url ?? "" }}
                variantes={p.variantes}
                tipo={p.tipoTalla}
                whatsapp={ajustes.whatsapp}
              />
            </div>

            <ul className="mt-6 space-y-3 border-y border-linea py-5 text-sm">
              <li className="flex gap-3">
                <span aria-hidden="true">✓</span>
                <span><strong>100% original.</strong> Nuevo, revisado pieza por pieza.</span>
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true">✓</span>
                <span>
                  <strong>Envío {dinero(ajustes.costoEnvio)}</strong> a todo el Ecuador. Gratis en compras mayores a {dinero(ajustes.envioGratisDesde)}.{" "}
                  <Link href="/envios" className="underline underline-offset-2">Ver envíos</Link>
                </span>
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true">✓</span>
                <span>
                  <strong>Cambios de talla</strong> sin complicaciones.{" "}
                  <Link href="/cambios" className="underline underline-offset-2">Ver política</Link>
                </span>
              </li>
            </ul>

            {p.descripcion && (
              <div className="mt-6">
                <h2 className="mb-2 font-semibold">Descripción</h2>
                <p className="leading-relaxed whitespace-pre-line text-[#333]">{p.descripcion}</p>
              </div>
            )}

            <p className="mt-8 text-xs leading-relaxed text-gris">{TIENDA.aviso}</p>
          </div>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section className="contenedor pb-8">
          <h2 className="titulo mb-6 text-4xl md:text-5xl">También te puede gustar</h2>
          <GrillaProductos productos={relacionados} />
        </section>
      )}
    </>
  );
}
