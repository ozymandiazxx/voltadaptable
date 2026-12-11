import Link from "next/link";
import { EtiquetaEstado } from "@/components/admin/EtiquetaEstado";
import { fechaCorta, obtenerResumen } from "@/lib/admin";
import { dinero } from "@/lib/tienda";

export default async function InicioPanel() {
  const r = await obtenerResumen();
  const n = (e: keyof typeof r.por_estado) => r.por_estado[e] ?? 0;

  return (
    <div className="space-y-6">
      <h1 className="titulo text-5xl">Hola 👋</h1>

      {/* Lo que requiere atención */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { t: "Nuevos por confirmar", v: n("nuevo"), href: "/admin/pedidos?estado=nuevo", destacar: n("nuevo") > 0 },
          { t: "Confirmados sin pago", v: n("confirmado"), href: "/admin/pedidos?estado=confirmado" },
          { t: "Pagados por entregar", v: n("pagado"), href: "/admin/pedidos?estado=pagado" },
          { t: "Productos agotados", v: r.agotados, href: "/admin/productos?filtro=agotados" },
        ].map((c) => (
          <Link key={c.t} href={c.href} className={`rounded-2xl p-4 transition hover:scale-[1.02] ${c.destacar ? "bg-volt" : "bg-white"}`}>
            <p className="titulo text-5xl">{c.v}</p>
            <p className="mt-1 text-sm font-medium">{c.t}</p>
          </Link>
        ))}
      </div>

      {/* Este mes */}
      <section className="rounded-2xl bg-tinta p-5 text-white">
        <h2 className="text-sm font-semibold text-white/60">Este mes · pedidos pagados y entregados</h2>
        <div className="mt-3 grid grid-cols-3 gap-4">
          <div>
            <p className="titulo text-3xl md:text-4xl">{r.mes.pedidos}</p>
            <p className="text-xs text-white/60">Pedidos</p>
          </div>
          <div>
            <p className="titulo text-3xl md:text-4xl">{dinero(Number(r.mes.ventas))}</p>
            <p className="text-xs text-white/60">Ventas</p>
          </div>
          <div>
            <p className="titulo text-3xl text-volt md:text-4xl">{dinero(Number(r.mes.ganancia))}</p>
            <p className="text-xs text-white/60">Ganancia</p>
          </div>
        </div>
        <Link href="/admin/ganancias" className="mt-4 inline-block text-sm underline underline-offset-4">Ver ganancias por mes</Link>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Últimos pedidos</h2>
            <Link href="/admin/pedidos" className="text-sm underline underline-offset-4">Ver todos</Link>
          </div>
          {r.ultimos.length === 0 ? (
            <p className="text-sm text-gris">Todavía no hay pedidos.</p>
          ) : (
            <ul className="divide-y divide-linea">
              {r.ultimos.map((p) => (
                <li key={p.id}>
                  <Link href={`/admin/pedidos/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-70">
                    <div>
                      <p className="font-semibold">#{p.numero} · {p.cliente_nombre}</p>
                      <p className="text-xs text-gris">{fechaCorta(p.creado_en)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{dinero(Number(p.total))}</p>
                      <EtiquetaEstado estado={p.estado} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Última unidad en stock</h2>
            <Link href="/admin/productos/nuevo" className="text-sm underline underline-offset-4">+ Nuevo producto</Link>
          </div>
          {r.stock_bajo.length === 0 ? (
            <p className="text-sm text-gris">Ninguna talla con una sola unidad.</p>
          ) : (
            <ul className="divide-y divide-linea text-sm">
              {r.stock_bajo.slice(0, 8).map((s) => (
                <li key={`${s.producto_id}-${s.talla}`}>
                  <Link href={`/admin/productos/${s.producto_id}`} className="flex justify-between py-2 hover:opacity-70">
                    <span>{s.nombre}</span>
                    <span className="font-semibold">Talla {s.talla}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
