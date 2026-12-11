import type { Metadata } from "next";
import { VistaCatalogo } from "@/components/VistaCatalogo";
import { leerFiltros } from "@/lib/catalogo";

export const metadata: Metadata = {
  title: "Catálogo",
  description: "Zapatillas, ropa y accesorios deportivos originales. Filtra por categoría, talla y precio.",
};

export default async function Catalogo({ searchParams }: PageProps<"/catalogo">) {
  return <VistaCatalogo titulo="Catálogo" filtros={leerFiltros(await searchParams)} />;
}
