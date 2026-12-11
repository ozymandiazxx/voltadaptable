"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { cambiarEstado, guardarNota } from "@/app/admin/acciones";

const TEXTO: Record<string, { boton: string; ayuda: string; estilo: string }> = {
  confirmado: { boton: "Confirmar pedido", ayuda: "Descuenta el stock de las tallas.", estilo: "bg-tinta text-white" },
  pagado: { boton: "Marcar como pagado", ayuda: "Recibiste la transferencia. Si no estaba confirmado, descuenta el stock.", estilo: "bg-emerald-600 text-white" },
  entregado: { boton: "Marcar como entregado", ayuda: "El cliente ya recibió su pedido.", estilo: "bg-white text-tinta ring-1 ring-tinta" },
  cancelado: { boton: "Cancelar pedido", ayuda: "Si ya se había descontado el stock, se devuelve.", estilo: "bg-white text-alerta ring-1 ring-alerta" },
};

type Props = {
  id: string;
  estado: string;
  siguientes: string[];
  notaInterna: string;
  referenciaPago: string;
  mensajes: { texto: string; href: string }[];
};

export function AccionesPedido({ id, estado, siguientes, notaInterna, referenciaPago, mensajes }: Props) {
  const router = useRouter();
  const [cargando, startTransition] = useTransition();
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const [nota, setNota] = useState(notaInterna);
  const [ref, setRef] = useState(referenciaPago);

  function cambiar(nuevo: string) {
    if (nuevo === "cancelado" && !confirm("¿Seguro que quieres cancelar este pedido? El stock descontado se devolverá.")) return;
    setMensaje(null);
    startTransition(async () => {
      const r = await cambiarEstado(id, nuevo);
      if (r.ok) {
        setMensaje({ ok: true, texto: `Pedido marcado como ${nuevo}.` });
        router.refresh();
      } else setMensaje({ ok: false, texto: r.error });
    });
  }

  function guardar() {
    setMensaje(null);
    startTransition(async () => {
      const r = await guardarNota(id, nota, ref);
      setMensaje(r.ok ? { ok: true, texto: "Notas guardadas." } : { ok: false, texto: r.error });
      if (r.ok) router.refresh();
    });
  }

  return (
    <aside className="space-y-5">
      <section className="rounded-2xl bg-white p-5">
        <h2 className="mb-3 font-semibold">Cambiar estado</h2>
        {siguientes.length === 0 ? (
          <p className="text-sm text-gris">Este pedido ya está {estado}. No admite más cambios.</p>
        ) : (
          <div className="space-y-3">
            {siguientes.map((s) => (
              <div key={s}>
                <button type="button" disabled={cargando} onClick={() => cambiar(s)} className={`boton w-full py-3 ${TEXTO[s].estilo}`}>
                  {TEXTO[s].boton}
                </button>
                <p className="mt-1 text-xs text-gris">{TEXTO[s].ayuda}</p>
              </div>
            ))}
          </div>
        )}
        {mensaje && (
          <p role="status" className={`mt-3 rounded-lg p-3 text-sm font-medium ${mensaje.ok ? "bg-emerald-50 text-emerald-800" : "bg-alerta/10 text-alerta"}`}>
            {mensaje.texto}
          </p>
        )}
      </section>

      <section className="rounded-2xl bg-white p-5">
        <h2 className="mb-3 font-semibold">Escribir al cliente</h2>
        <div className="space-y-2">
          {mensajes.map((m) => (
            <a key={m.texto} href={m.href} target="_blank" rel="noopener noreferrer" className="boton w-full bg-[#25d366] py-2.5 text-sm text-tinta">
              {m.texto}
            </a>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">Notas internas</h2>
        <label className="block text-sm">
          <span className="mb-1 block text-gris">Referencia del pago (n.º de comprobante)</span>
          <input value={ref} onChange={(e) => setRef(e.target.value)} maxLength={100} className="h-11 w-full rounded-xl border border-linea px-3" />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block text-gris">Notas (solo tú las ves)</span>
          <textarea value={nota} onChange={(e) => setNota(e.target.value)} maxLength={1000} rows={3} className="w-full rounded-xl border border-linea px-3 py-2" />
        </label>
        <button type="button" onClick={guardar} disabled={cargando} className="boton w-full py-2.5 text-sm">
          Guardar notas
        </button>
      </section>
    </aside>
  );
}
