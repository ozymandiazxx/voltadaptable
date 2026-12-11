import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { Encabezado } from "@/components/Encabezado";
import { Pie } from "@/components/Pie";
import { FaltaConfigurar } from "@/components/FaltaConfigurar";
import { PanelCarrito } from "@/components/Carrito";
import { supabaseConfigurado } from "@/lib/supabase/publico";
import { TIENDA } from "@/lib/tienda";
import { listarCategorias, obtenerAjustes, type Ajustes, type Categoria } from "@/lib/catalogo";

const anton = Anton({ variable: "--font-anton", weight: "400", subsets: ["latin"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });

// El catálogo y el stock cambian seguido: siempre se leen frescos de la base de datos.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITIO_URL || "http://localhost:3000"),
  title: { default: `${TIENDA.nombre} · Zapatillas y ropa deportiva original`, template: `%s · ${TIENDA.nombre}` },
  description: TIENDA.descripcion,
  openGraph: { siteName: TIENDA.nombre, locale: "es_EC", type: "website" },
};

export const viewport: Viewport = { themeColor: "#111111" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Si la base de datos aún no está configurada, la página sigue mostrándose (con el aviso de error.tsx).
  let categorias: Categoria[] = [];
  let ajustes: Ajustes | null = null;
  try {
    [categorias, ajustes] = await Promise.all([listarCategorias(), obtenerAjustes()]);
  } catch {}

  return (
    <html lang="es" className={`${anton.variable} ${inter.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:p-2">
          Saltar al contenido
        </a>
        <Encabezado categorias={categorias} gratisDesde={ajustes?.envioGratisDesde ?? 120} />
        <main id="contenido" className="flex-1">
          {supabaseConfigurado() ? children : <FaltaConfigurar />}
        </main>
        <Pie ajustes={ajustes} />
        <PanelCarrito costoEnvio={ajustes?.costoEnvio ?? 6} gratisDesde={ajustes?.envioGratisDesde ?? 120} />
      </body>
    </html>
  );
}
