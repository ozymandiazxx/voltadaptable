"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { guardarAjustes } from "@/app/admin/acciones";

type Datos = { costo_envio: number; envio_gratis_desde: number; whatsapp: string; datos_bancarios: string };

export function FormularioAjustes({ inicial }: { inicial: Datos }) {
  const router = useRouter();
  const [d, setD] = useState({ ...inicial, costo_envio: String(inicial.costo_envio), envio_gratis_desde: String(inicial.envio_gratis_desde) });
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [cargando, startTransition] = useTransition();
  const campo = "h-12 w-full rounded-xl border border-linea px-4 outline-none focus:border-tinta";

  function guardar(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const r = await guardarAjustes({
        costo_envio: Number(d.costo_envio.replace(",", ".")),
        envio_gratis_desde: Number(d.envio_gratis_desde.replace(",", ".")),
        whatsapp: d.whatsapp,
        datos_bancarios: d.datos_bancarios,
      });
      setMensaje(r.ok ? { ok: true, texto: "✓ Ajustes guardados. Ya se ven en la tienda." } : { ok: false, texto: r.error });
      if (r.ok) router.refresh();
    });
  }

  return (
    <form onSubmit={guardar} className="space-y-5">
      <section className="space-y-4 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">WhatsApp de la tienda</h2>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Número de celular</span>
          <input value={d.whatsapp} onChange={(e) => setD({ ...d, whatsapp: e.target.value })} inputMode="tel" placeholder="0991234567" maxLength={16} className={campo} />
          <span className="mt-1 block text-xs text-gris">Aquí te llegan los pedidos y consultas de los clientes.</span>
        </label>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">Envío</h2>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Costo de envío ($)</span>
            <input value={d.costo_envio} onChange={(e) => setD({ ...d, costo_envio: e.target.value })} inputMode="decimal" required className={campo} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Gratis en compras mayores a ($)</span>
            <input value={d.envio_gratis_desde} onChange={(e) => setD({ ...d, envio_gratis_desde: e.target.value })} inputMode="decimal" required className={campo} />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">Datos para transferencia</h2>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Se envían al cliente cuando confirmas su pedido</span>
          <textarea
            value={d.datos_bancarios}
            onChange={(e) => setD({ ...d, datos_bancarios: e.target.value })}
            rows={5}
            maxLength={1000}
            placeholder={"Banco Pichincha\nCuenta de ahorros: 2200000000\nTitular: Nombre Apellido\nCédula: 1700000000"}
            className="w-full rounded-xl border border-linea px-4 py-3 outline-none focus:border-tinta"
          />
          <span className="mt-1 block text-xs text-gris">No se muestran en la tienda: solo van en el mensaje de confirmación por WhatsApp.</span>
        </label>
      </section>

      {mensaje && (
        <p role="status" className={`rounded-xl p-3 text-sm font-medium ${mensaje.ok ? "bg-emerald-50 text-emerald-800" : "bg-alerta/10 text-alerta"}`}>
          {mensaje.texto}
        </p>
      )}
      <button disabled={cargando} className="boton w-full py-3.5 md:w-auto md:px-10">
        {cargando ? "Guardando…" : "Guardar ajustes"}
      </button>
    </form>
  );
}
