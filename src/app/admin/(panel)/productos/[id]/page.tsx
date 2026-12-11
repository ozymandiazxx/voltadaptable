import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FormularioProducto } from "@/components/admin/FormularioProducto";
import { listarCategoriasAdmin, obtenerProductoAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Editar producto" };

export default async function EditarProducto({ params, searchParams }: PageProps<"/admin/productos/[id]">) {
  const { id } = await params;
  const { creado } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [p, categorias] = await Promise.all([obtenerProductoAdmin(id), listarCategoriasAdmin()]);
  if (!p) notFound();

  return (
    <div>
      <Link href="/admin/productos" className="text-sm text-gris hover:text-tinta">← Productos</Link>
      <h1 className="titulo mt-2 mb-5 text-5xl">{p.nombre}</h1>
      {creado && <p className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">✓ Producto creado. Ya está en la tienda{p.visible ? "" : " (oculto)"}.</p>}
      <FormularioProducto
        key={p.id}
        categorias={categorias}
        inicial={{ ...p, precio: Number(p.precio), precio_antes: p.precio_antes === null ? null : Number(p.precio_antes), costo: Number(p.costo) }}
      />
    </div>
  );
}
