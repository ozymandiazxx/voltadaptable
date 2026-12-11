import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AccionesPedido } from "@/components/admin/AccionesPedido";
import { EtiquetaEstado } from "@/components/admin/EtiquetaEstado";
import { SIGUIENTES, fechaCorta, obtenerAjustesAdmin, obtenerPedido, whatsappCliente } from "@/lib/admin";

import { TIENDA, dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Pedido" };

export default async function DetallePedido({ params }: PageProps<"/admin/pedidos/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [p, ajustes] = await Promise.all([obtenerPedido(id), obtenerAjustesAdmin()]);
  if (!p) notFound();

  const nombre = p.cliente_nombre.split(" ")[0];
  const lineas = p.items.map((i) => `• ${i.producto_nombre} · talla ${i.talla}${i.cantidad > 1 ? ` x${i.cantidad}` : ""}`).join("\n");
  const total = dinero(Number(p.total));
  const mensajes = [
    {
      texto: "Confirmar y enviar datos bancarios",
      mensaje: `Hola ${nombre}, te saluda ${TIENDA.nombre}. ✅ Confirmamos tu pedido #${p.numero}:\n${lineas}\nTotal: ${total}\n\nPuedes transferir a:\n${ajustes.datos_bancarios || "[agrega tus datos bancarios en Ajustes]"}\n\nCuando transfieras, envíanos el comprobante por aquí. ¡Gracias!`,
    },
    {
      texto: "Avisar que no hay talla",
      mensaje: `Hola ${nombre}, te saluda ${TIENDA.nombre}. Lamentablemente ya no tenemos disponible una de las tallas de tu pedido #${p.numero}. ¿Te gustaría cambiarla por otra talla o modelo?`,
    },
    {
      texto: "Pago recibido",
      mensaje: `Hola ${nombre}, recibimos tu pago del pedido #${p.numero} 🙌 Lo despachamos y te enviamos la guía de envío.`,
    },
  ];

  return (
    <div className="space-y-5">
      <Link href="/admin/pedidos" className="text-sm text-gris hover:text-tinta">← Pedidos</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="titulo text-5xl">Pedido #{p.numero}</h1>
          <p className="text-sm text-gris">{fechaCorta(p.creado_en)}</p>
        </div>
        <EtiquetaEstado estado={p.estado} />
      </div>

      <div className="grid gap-5 md:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          {/* Productos */}
          <section className="rounded-2xl bg-white p-5">
            <h2 className="mb-3 font-semibold">Productos</h2>
            <ul className="divide-y divide-linea text-sm">
              {p.items.map((i) => (
                <li key={`${i.producto_nombre}-${i.talla}`} className="flex justify-between gap-3 py-2.5">
                  <div>
                    <p className="font-semibold">
                      {i.producto_id ? <Link href={`/admin/productos/${i.producto_id}`} className="hover:underline">{i.producto_nombre}</Link> : i.producto_nombre}
                    </p>
                    <p className="text-gris">
                      Talla {i.talla} · {i.cantidad} × {dinero(Number(i.precio_unitario))} · costo {dinero(Number(i.costo_unitario))}
                    </p>
                    {p.estado === "nuevo" && (
                      <p className={`mt-0.5 text-xs font-semibold ${i.stock_actual !== null && i.stock_actual >= i.cantidad ? "text-emerald-700" : "text-alerta"}`}>
                        {i.stock_actual === null ? "Talla eliminada" : `Stock actual: ${i.stock_actual}`}
                      </p>
                    )}
                  </div>
                  <p className="font-semibold">{dinero(Number(i.subtotal))}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-linea pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{dinero(Number(p.subtotal))}</dd></div>
              <div className="flex justify-between"><dt>Envío</dt><dd>{Number(p.costo_envio) === 0 ? "Gratis" : dinero(Number(p.costo_envio))}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{total}</dd></div>
              <div className="flex justify-between text-gris"><dt>Costo de los productos</dt><dd>{dinero(Number(p.costo_total))}</dd></div>
              <div className="flex justify-between font-semibold text-emerald-700"><dt>Ganancia</dt><dd>{dinero(Number(p.ganancia))}</dd></div>
            </dl>
          </section>

          {/* Cliente */}
          <section className="rounded-2xl bg-white p-5 text-sm">
            <h2 className="mb-3 font-semibold">Cliente y entrega</h2>
            <p className="font-semibold">{p.cliente_nombre}</p>
            <p>
              <a href={`tel:${p.telefono}`} className="underline underline-offset-2">{p.telefono}</a>
            </p>
            <p className="mt-2">{p.ciudad}, {p.direccion}</p>
            {p.referencia && <p className="text-gris">Referencia: {p.referencia}</p>}
            {p.notas && <p className="mt-2 rounded-lg bg-humo p-2">Nota del cliente: {p.notas}</p>}
          </section>
        </div>

        <AccionesPedido
          id={p.id}
          estado={p.estado}
          siguientes={SIGUIENTES[p.estado]}
          notaInterna={p.nota_interna}
          referenciaPago={p.referencia_pago}
          mensajes={mensajes.map((m) => ({ texto: m.texto, href: whatsappCliente(p.telefono, m.mensaje) }))}
        />
      </div>
    </div>
  );
}
