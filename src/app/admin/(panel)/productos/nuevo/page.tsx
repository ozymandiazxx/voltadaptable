import type { Metadata } from "next";
import Link from "next/link";
import { FormularioProducto } from "@/components/admin/FormularioProducto";
import { listarCategoriasAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Nuevo producto" };

export default async function NuevoProducto() {
  const categorias = await listarCategoriasAdmin();
  return (
    <div>
      <Link href="/admin/productos" className="text-sm text-gris hover:text-tinta">← Productos</Link>
      <h1 className="titulo mt-2 mb-5 text-5xl">Nuevo producto</h1>
      <FormularioProducto
        categorias={categorias}
        inicial={{
          nombre: "", marca: "", categoria_id: categorias[0]?.id ?? 0, genero: "Unisex", descripcion: "",
          precio: null, precio_antes: null, costo: null, tipo_talla: "calzado", destacado: false, visible: true,
          variantes: [], fotos: [],
        }}
      />
    </div>
  );
}
