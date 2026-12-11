import type { Metadata } from "next";
import Link from "next/link";
import { EtiquetaEstado } from "@/components/admin/EtiquetaEstado";
import { ESTADOS, fechaCorta, listarPedidos, type Estado } from "@/lib/admin";
import { dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Pedidos" };

export default async function Pedidos({ searchParams }: PageProps<"/admin/pedidos">) {
  const { estado: e } = await searchParams;
  const estado = ESTADOS.find((x) => x.valor === e)?.valor ?? null;
  const pedidos = await listarPedidos(estado as Estado | null);

  return (
    <div>
      <h1 className="titulo mb-4 text-5xl">Pedidos</h1>
      <nav aria-label="Filtrar por estado" className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <Link href="/admin/pedidos" aria-current={!estado} className="chip bg-white">Todos</Link>
        {ESTADOS.map((x) => (
          <Link key={x.valor} href={`/admin/pedidos?estado=${x.valor}`} aria-current={estado === x.valor} className="chip bg-white">
            {x.texto}
          </Link>
        ))}
      </nav>

      {pedidos.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gris">No hay pedidos {estado ? `en estado "${estado}"` : "todavía"}.</p>
      ) : (
        <ul className="space-y-2">
          {pedidos.map((p) => (
            <li key={p.id}>
              <Link href={`/admin/pedidos/${p.id}`} className="block rounded-2xl bg-white p-4 transition hover:ring-2 hover:ring-tinta">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      #{p.numero} · {p.cliente_nombre}
                    </p>
                    <p className="text-xs text-gris">
                      {fechaCorta(p.creado_en)} · {p.ciudad}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-bold">{dinero(Number(p.total))}</p>
                    <EtiquetaEstado estado={p.estado} />
                  </div>
                </div>
                <p className="mt-2 truncate text-sm text-[#333]">{p.productos}</p>
                <p className="mt-1 text-xs text-gris">
                  Ganancia: <strong className="text-emerald-700">{dinero(Number(p.ganancia))}</strong>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
