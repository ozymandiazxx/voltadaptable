import Link from "next/link";
import { GrillaProductos } from "@/components/TarjetaProducto";
import { listarCategorias, listarProductos, obtenerAjustes } from "@/lib/catalogo";
import { TIENDA, dinero, enlaceWhatsApp } from "@/lib/tienda";

export default async function Portada() {
  const [productos, categorias, ajustes] = await Promise.all([listarProductos(), listarCategorias(), obtenerAjustes()]);
  const disponibles = productos.filter((p) => p.disponible);
  const destacados = disponibles.filter((p) => p.destacado).slice(0, 8);
  const ofertas = disponibles.filter((p) => p.precioAntes && p.precioAntes > p.precio).slice(0, 4);
  const portadaCategoria = (slug: string) => productos.find((p) => p.categoria.slug === slug && p.fotos[0])?.fotos[0]?.url;
  const wa = enlaceWhatsApp(ajustes.whatsapp, `Hola ${TIENDA.nombre}, estoy buscando un modelo o talla.`);

  return (
    <>
      {/* ---------- Héroe ---------- */}
      <section className="overflow-hidden bg-tinta text-white">
        <div className="contenedor grid items-center gap-6 py-12 md:min-h-[78vh] md:grid-cols-[1.1fr_0.9fr] md:py-20">
          <div className="animate-entrar">
            <p className="mb-5 inline-block rounded-full border border-white/25 px-3 py-1 text-xs font-semibold tracking-widest uppercase">
              100% originales
            </p>
            <h1 className="titulo text-[clamp(64px,13vw,168px)]">
              Muévete
              <br />
              en <span className="text-volt">original.</span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-[#cfcfcf]">
              Zapatillas, ropa y accesorios deportivos seleccionados uno por uno. Pide en minutos y recibe en todo el Ecuador.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogo" className="boton bg-white text-tinta">
                Ver catálogo
              </Link>
              <Link href="/ofertas" className="boton border border-white/30 bg-transparent">
                Ofertas
              </Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ejemplos/hero-1.svg"
            alt=""
            aria-hidden="true"
            className="animate-flotar -order-1 mx-auto w-full max-w-[340px] drop-shadow-[0_30px_30px_rgba(0,0,0,.6)] md:order-none md:max-w-[620px]"
          />
        </div>
      </section>

      {/* ---------- Beneficios ---------- */}
      <section className="border-b border-linea">
        <ul className="contenedor grid grid-cols-1 divide-y divide-linea text-sm sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {[
            ["Originales garantizados", "Cada pieza revisada: etiquetas, caja y costuras."],
            [`Envío ${dinero(ajustes.costoEnvio)} a todo el país`, `Gratis en compras mayores a ${dinero(ajustes.envioGratisDesde)}.`],
            ["Compra sin cuenta", "Pides en la web y confirmamos por WhatsApp."],
          ].map(([t, d]) => (
            <li key={t} className="py-5 sm:px-6 sm:first:pl-0">
              <p className="font-semibold">{t}</p>
              <p className="text-gris">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------- Categorías ---------- */}
      {categorias.length > 0 && (
        <section className="contenedor py-14 md:py-20">
          <h2 className="titulo mb-6 text-5xl md:text-6xl">Compra por categoría</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {categorias.map((c) => {
              const img = portadaCategoria(c.slug);
              return (
                <Link key={c.slug} href={`/catalogo?cat=${c.slug}`} className="group relative block aspect-[4/3] overflow-hidden bg-humo sm:aspect-[3/4]">
                  {img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={img} alt="" aria-hidden="true" loading="lazy" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/60 to-transparent p-5 pt-16 text-white">
                    <span className="titulo text-4xl">{c.nombre}</span>
                    <span className="grid size-10 place-items-center rounded-full bg-white text-tinta transition group-hover:bg-volt" aria-hidden="true">→</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ---------- Destacados ---------- */}
      {destacados.length > 0 && (
        <section className="contenedor pb-14 md:pb-20">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="titulo text-5xl md:text-6xl">Lo más buscado</h2>
            <Link href="/catalogo" className="shrink-0 font-semibold underline underline-offset-4">
              Ver todo
            </Link>
          </div>
          <GrillaProductos productos={destacados} />
        </section>
      )}

      {/* ---------- Ofertas ---------- */}
      {ofertas.length > 0 && (
        <section className="bg-volt py-14 md:py-20">
          <div className="contenedor">
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="titulo text-5xl md:text-6xl">Ofertas</h2>
              <Link href="/ofertas" className="shrink-0 font-semibold underline underline-offset-4">
                Ver todas
              </Link>
            </div>
            <GrillaProductos productos={ofertas} />
          </div>
        </section>
      )}

      {/* ---------- Cómo comprar ---------- */}
      <section className="contenedor py-14 md:py-20">
        <h2 className="titulo mb-8 text-5xl md:text-6xl">Así de fácil</h2>
        <ol className="grid gap-3 sm:grid-cols-3">
          {[
            ["Elige", "Escoge tu producto y tu talla, y agrégalo al carrito."],
            ["Pide", "Deja tus datos de entrega. Te llega el resumen por WhatsApp."],
            ["Paga y recibe", "Transfieres cuando confirmemos tu pedido y lo enviamos."],
          ].map(([t, d], i) => (
            <li key={t} className="bg-humo p-7">
              <span className="titulo text-6xl text-tinta/15">0{i + 1}</span>
              <p className="mt-3 text-lg font-semibold">{t}</p>
              <p className="text-gris">{d}</p>
            </li>
          ))}
        </ol>
        <Link href="/como-comprar" className="mt-6 inline-block font-semibold underline underline-offset-4">
          Más detalles
        </Link>
      </section>

      {/* ---------- Llamado final ---------- */}
      <section className="contenedor pb-4">
        <div className="bg-tinta px-6 py-14 text-center text-white md:py-20">
          <h2 className="titulo text-5xl md:text-7xl">
            ¿Buscas un modelo
            <br />o una talla?
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[#cfcfcf]">Escríbenos y lo buscamos por ti.</p>
          {wa ? (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="boton mt-8 bg-volt text-tinta">
              Escribir por WhatsApp
            </a>
          ) : (
            <Link href="/catalogo" className="boton mt-8 bg-volt text-tinta">
              Ver catálogo
            </Link>
          )}
        </div>
      </section>
    </>
  );
}
