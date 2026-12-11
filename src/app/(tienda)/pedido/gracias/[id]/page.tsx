import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { obtenerAjustes } from "@/lib/catalogo";
import { supabasePublico } from "@/lib/supabase/publico";
import { TIENDA, dinero, enlaceWhatsApp } from "@/lib/tienda";

export const metadata: Metadata = { title: "¡Gracias por tu pedido!", robots: { index: false } };

type Resumen = {
  numero: number;
  cliente_nombre: string;
  ciudad: string;
  direccion: string;
  referencia: string;
  notas: string;
  subtotal: number;
  costo_envio: number;
  total: number;
  items: { producto_nombre: string; talla: string; cantidad: number; precio_unitario: number; subtotal: number }[];
};

export default async function Gracias({ params }: PageProps<"/pedido/gracias/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  // resumen_pedido solo devuelve datos si se conoce el id secreto del pedido, y nunca incluye costos
  const [{ data }, ajustes] = await Promise.all([supabasePublico().rpc("resumen_pedido", { p_id: id }), obtenerAjustes()]);
  const p = data as Resumen | null;
  if (!p) notFound();

  const mensaje = [
    `Hola ${TIENDA.nombre}, acabo de hacer el pedido #${p.numero}:`,
    "",
    ...p.items.map(
      (i) => `• ${i.producto_nombre} · ${i.talla === "Única" ? "talla única" : `talla ${i.talla}`}${i.cantidad > 1 ? ` · x${i.cantidad}` : ""} · ${dinero(Number(i.subtotal))}`,
    ),
    "",
    `Subtotal: ${dinero(Number(p.subtotal))}`,
    `Envío: ${Number(p.costo_envio) === 0 ? "gratis" : dinero(Number(p.costo_envio))}`,
    `Total: ${dinero(Number(p.total))}`,
    "",
    `Nombre: ${p.cliente_nombre}`,
    `Entrega: ${p.ciudad}, ${p.direccion}${p.referencia ? ` (${p.referencia})` : ""}`,
    ...(p.notas ? [`Nota: ${p.notas}`] : []),
    "",
    "Quedo pendiente de la confirmación de talla y stock para hacer la transferencia.",
  ].join("\n");
  const wa = enlaceWhatsApp(ajustes.whatsapp, mensaje);

  return (
    <div className="contenedor py-10 md:py-16">
      <div className="mx-auto max-w-2xl">
        <p className="animate-entrar inline-block rounded-full bg-volt px-3 py-1 text-sm font-bold">Pedido #{p.numero}</p>
        <h1 className="titulo animate-entrar mt-4 text-6xl md:text-8xl">¡Gracias, {p.cliente_nombre.split(" ")[0]}!</h1>
        <p className="mt-4 text-lg">Recibimos tu pedido. Ahora envíanos el resumen por WhatsApp para atenderte más rápido.</p>

        {wa ? (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="boton mt-6 w-full bg-[#25d366] py-4 text-base text-tinta sm:w-auto">
            Enviar pedido por WhatsApp
          </a>
        ) : (
          <p className="mt-6 rounded-xl bg-humo p-4 text-sm">Te escribiremos pronto al celular que nos dejaste.</p>
        )}

        <div className="mt-10 rounded-2xl border-2 border-tinta p-6">
          <h2 className="titulo text-3xl">Qué sigue</h2>
          <ol className="mt-4 space-y-4">
            {[
              ["Verificamos tu talla y el stock", "Tu pedido está sujeto a esta verificación. Te confirmamos por WhatsApp."],
              ["Te enviamos los datos para transferir", "Solo después de confirmar. No transfieras antes de nuestra confirmación."],
              ["Envías el comprobante y despachamos", "Con tu número de pedido. Te pasamos la guía de envío."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <span className="titulo grid size-9 shrink-0 place-items-center rounded-full bg-tinta text-lg text-white">{i + 1}</span>
                <div>
                  <p className="font-semibold">{t}</p>
                  <p className="text-sm text-gris">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-8 rounded-2xl bg-humo p-6">
          <h2 className="mb-3 font-semibold">Resumen</h2>
          <ul className="space-y-2 text-sm">
            {p.items.map((i) => (
              <li key={`${i.producto_nombre}-${i.talla}`} className="flex justify-between gap-4">
                <span>
                  {i.producto_nombre} · {i.talla === "Única" ? "talla única" : `talla ${i.talla}`}
                  {i.cantidad > 1 && ` · x${i.cantidad}`}
                </span>
                <span className="whitespace-nowrap">{dinero(Number(i.subtotal))}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-linea pt-4 text-sm">
            <div className="flex justify-between"><dt>Envío</dt><dd>{Number(p.costo_envio) === 0 ? "Gratis" : dinero(Number(p.costo_envio))}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>{dinero(Number(p.total))}</dd></div>
          </dl>
          <p className="mt-4 text-sm text-gris">
            Entrega: {p.ciudad}, {p.direccion}
            {p.referencia && ` (${p.referencia})`}
          </p>
        </div>

        <p className="mt-6 text-sm text-gris">
          Guarda esta página o tu número de pedido <strong className="text-tinta">#{p.numero}</strong>.{" "}
          <Link href="/catalogo" className="underline underline-offset-2">Seguir comprando</Link>
        </p>
      </div>
    </div>
  );
}
