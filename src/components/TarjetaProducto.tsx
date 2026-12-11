import Link from "next/link";
import type { Producto } from "@/lib/catalogo";
import { descuento } from "@/lib/tienda";
import { Precio } from "@/components/Precio";

export function TarjetaProducto({ p, indice = 0 }: { p: Producto; indice?: number }) {
  const foto = p.fotos[0];
  const segunda = p.fotos[1];
  const off = descuento(p.precio, p.precioAntes);
  const tallas = p.variantes.filter((v) => v.stock > 0).map((v) => v.talla);

  return (
    <article className="group animate-entrar" style={{ animationDelay: `${Math.min(indice, 8) * 60}ms` }}>
      <Link href={`/producto/${p.slug}`} className="block">
        <div className="relative mb-3 aspect-square overflow-hidden bg-humo">
          {foto ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={foto.url}
                alt={foto.alt}
                loading={indice < 4 ? "eager" : "lazy"}
                className={`size-full object-cover transition duration-500 group-hover:scale-105 ${segunda ? "group-hover:opacity-0" : ""} ${p.disponible ? "" : "opacity-50 grayscale"}`}
              />
              {segunda && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={segunda.url} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 size-full object-cover opacity-0 transition duration-500 group-hover:opacity-100" />
              )}
            </>
          ) : (
            <div className="grid size-full place-items-center text-sm text-gris">Sin foto</div>
          )}
          <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
            {!p.disponible && <span className="bg-tinta px-2.5 py-1 text-xs font-bold text-white">Agotado</span>}
            {p.disponible && off && <span className="bg-volt px-2.5 py-1 text-xs font-bold">−{off}%</span>}
          </div>
        </div>
        <h3 className="font-semibold leading-snug">{p.nombre}</h3>
        <p className="text-sm text-gris">
          {p.genero} · {p.categoria.nombre}
        </p>
        <Precio precio={p.precio} antes={p.precioAntes} className="mt-1" />
        {p.disponible && p.tipoTalla !== "unica" && (
          <p className="mt-1 truncate text-xs text-gris" aria-label={`Tallas disponibles: ${tallas.join(", ")}`}>
            Tallas: {tallas.join(" · ")}
          </p>
        )}
      </Link>
    </article>
  );
}

export function GrillaProductos({ productos }: { productos: Producto[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-4 lg:grid-cols-3 xl:grid-cols-4">
      {productos.map((p, i) => (
        <TarjetaProducto key={p.id} p={p} indice={i} />
      ))}
    </div>
  );
}
