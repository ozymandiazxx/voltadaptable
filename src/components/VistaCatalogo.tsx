import { Suspense } from "react";
import { FiltrosCatalogo } from "@/components/FiltrosCatalogo";
import { GrillaProductos } from "@/components/TarjetaProducto";
import { filtrar, listarCategorias, listarProductos, tallasDisponibles, type Filtros } from "@/lib/catalogo";

export async function VistaCatalogo({ titulo, subtitulo, filtros }: { titulo: string; subtitulo?: string; filtros: Filtros }) {
  const [todos, categorias] = await Promise.all([listarProductos(), listarCategorias()]);
  const base = filtros.ofertas ? todos.filter((p) => p.precioAntes && p.precioAntes > p.precio) : todos;
  const productos = filtrar(base, filtros);

  return (
    <div className="contenedor py-8 md:py-12">
      <h1 className="titulo text-6xl md:text-8xl">{titulo}</h1>
      {subtitulo && <p className="mt-2 text-gris">{subtitulo}</p>}
      <div className="mt-6 mb-8 md:max-w-3xl">
        {/* key: reinicia el formulario cuando cambian los filtros desde un enlace del menú */}
        <Suspense>
          <FiltrosCatalogo key={[filtros.cat, filtros.talla, filtros.min, filtros.max, filtros.orden].join("|")} filtros={filtros} categorias={categorias} tallas={tallasDisponibles(filtros.cat ? base.filter((p) => p.categoria.slug === filtros.cat) : base)} total={productos.length} />
        </Suspense>
      </div>
      {productos.length > 0 ? (
        <GrillaProductos productos={productos} />
      ) : (
        <div className="bg-humo px-6 py-16 text-center">
          <p className="titulo text-4xl">Sin resultados</p>
          <p className="mt-2 text-gris">Prueba con otra talla, otro precio o escríbenos y lo buscamos por ti.</p>
        </div>
      )}
    </div>
  );
}
