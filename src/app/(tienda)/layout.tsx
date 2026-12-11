import type { ReactNode } from "react";
import { Encabezado } from "@/components/Encabezado";
import { Pie } from "@/components/Pie";
import { FaltaConfigurar } from "@/components/FaltaConfigurar";
import { PanelCarrito } from "@/components/Carrito";
import { supabaseConfigurado } from "@/lib/supabase/publico";
import { listarCategorias, obtenerAjustes, type Ajustes, type Categoria } from "@/lib/catalogo";

// El catálogo y el stock cambian seguido: siempre se leen frescos de la base de datos.
export const dynamic = "force-dynamic";

export default async function LayoutTienda({ children }: { children: ReactNode }) {
  // Si la base de datos aún no está configurada, la página sigue mostrándose con un aviso.
  let categorias: Categoria[] = [];
  let ajustes: Ajustes | null = null;
  try {
    [categorias, ajustes] = await Promise.all([listarCategorias(), obtenerAjustes()]);
  } catch {}

  return (
    <>
      <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-2">
        Saltar al contenido
      </a>
      <Encabezado categorias={categorias} gratisDesde={ajustes?.envioGratisDesde ?? 120} />
      <main id="contenido" className="flex-1">
        {supabaseConfigurado() ? children : <FaltaConfigurar />}
      </main>
      <Pie ajustes={ajustes} />
      <PanelCarrito costoEnvio={ajustes?.costoEnvio ?? 6} gratisDesde={ajustes?.envioGratisDesde ?? 120} />
    </>
  );
}
