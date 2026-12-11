import type { Metadata } from "next";
import Link from "next/link";
import { EtiquetaEstado } from "@/components/admin/EtiquetaEstado";
import { fechaCorta, listarPedidos, nombreMes, obtenerGanancias } from "@/lib/admin";
import { dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Ganancias" };

export default async function Ganancias({ searchParams }: PageProps<"/admin/ganancias">) {
  const { mes: mesParam } = await searchParams;
  const [meses, pedidos] = await Promise.all([obtenerGanancias(), listarPedidos(null)]);
  const mes = typeof mesParam === "string" && /^\d{4}-\d{2}$/.test(mesParam) ? mesParam : meses[0]?.mes.slice(0, 7);
  const mesLocal = (iso: string) =>
    new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "America/Guayaquil" }).format(new Date(iso));
  const delMes = pedidos.filter((p) => (p.estado === "pagado" || p.estado === "entregado") && mesLocal(p.creado_en) === mes);
  const total = meses.reduce((s, m) => s + Number(m.ganancia), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="titulo text-5xl">Ganancias</h1>
        <p className="mt-1 text-sm text-gris">
          Solo cuentan los pedidos <strong>pagados</strong> y <strong>entregados</strong>. Ganancia = precio de venta − tu costo (el envío va aparte).
        </p>
      </div>

      {meses.length === 0 ? (
        <p className="rounded-2xl bg-white p-8 text-center text-gris">Todavía no hay pedidos pagados.</p>
      ) : (
        <>
          <div className="rounded-2xl bg-tinta p-5 text-white">
            <p className="text-sm text-white/60">Ganancia total</p>
            <p className="titulo text-5xl text-volt">{dinero(total)}</p>
          </div>

          <section className="overflow-x-auto rounded-2xl bg-white">
            <table className="w-full text-sm">
              <caption className="px-5 pt-4 text-left font-semibold">Por mes</caption>
              <thead>
                <tr className="border-b border-linea text-left text-gris">
                  <th scope="col" className="px-5 py-3 font-medium">Mes</th>
                  <th scope="col" className="hidden px-3 py-3 text-right font-medium sm:table-cell">Pedidos</th>
                  <th scope="col" className="px-3 py-3 text-right font-medium">Ventas</th>
                  <th scope="col" className="hidden px-3 py-3 text-right font-medium sm:table-cell">Costo</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Ganancia</th>
                </tr>
              </thead>
              <tbody>
                {meses.map((m) => {
                  const clave = m.mes.slice(0, 7);
                  return (
                    <tr key={clave} className={`border-b border-linea last:border-0 ${clave === mes ? "bg-volt/30" : ""}`}>
                      <th scope="row" className="px-5 py-3 text-left font-semibold">
                        <Link href={`/admin/ganancias?mes=${clave}`} className="underline underline-offset-2">{nombreMes(m.mes)}</Link>
                      </th>
                      <td className="hidden px-3 py-3 text-right tabular-nums sm:table-cell">{m.pedidos}</td>
                      <td className="px-3 py-3 text-right tabular-nums">{dinero(Number(m.ventas))}</td>
                      <td className="hidden px-3 py-3 text-right text-gris tabular-nums sm:table-cell">{dinero(Number(m.costo))}</td>
                      <td className="px-5 py-3 text-right font-bold text-emerald-700 tabular-nums">{dinero(Number(m.ganancia))}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>

          {mes && (
            <section className="rounded-2xl bg-white p-5">
              <h2 className="mb-3 font-semibold">Pedidos de {nombreMes(`${mes}-01T00:00:00Z`)}</h2>
              {delMes.length === 0 ? (
                <p className="text-sm text-gris">Sin pedidos pagados este mes.</p>
              ) : (
                <ul className="divide-y divide-linea text-sm">
                  {delMes.map((p) => (
                    <li key={p.id}>
                      <Link href={`/admin/pedidos/${p.id}`} className="flex items-center justify-between gap-3 py-2.5 hover:opacity-70">
                        <div className="min-w-0">
                          <p className="font-semibold">#{p.numero} · {p.cliente_nombre} <EtiquetaEstado estado={p.estado} /></p>
                          <p className="truncate text-xs text-gris">{fechaCorta(p.creado_en)} · {p.productos}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-bold text-emerald-700">+{dinero(Number(p.ganancia))}</p>
                          <p className="text-xs text-gris">de {dinero(Number(p.subtotal))}</p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
}
