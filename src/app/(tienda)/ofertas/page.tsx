import type { Metadata } from "next";
import { VistaCatalogo } from "@/components/VistaCatalogo";
import { leerFiltros } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Ofertas",
  description: "Zapatillas y ropa deportiva original con descuento.",
};

export default async function Ofertas({ searchParams }: PageProps<"/ofertas">) {
  return <VistaCatalogo titulo="Ofertas" subtitulo="Originales con descuento, mientras haya stock." filtros={leerFiltros(await searchParams, true)} />;
}
