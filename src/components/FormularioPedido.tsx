"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { enviarPedido, revisarCarrito, type CarritoRevisado } from "@/app/(tienda)/pedido/acciones";
import { SelectorCantidad } from "@/components/Carrito";
import { carrito, useCarrito } from "@/lib/carrito";
import { dinero } from "@/lib/tienda";

type Campo = "nombre" | "telefono" | "ciudad" | "direccion" | "referencia" | "notas";

export function FormularioPedido() {
  const { items, listo } = useCarrito();
  const router = useRouter();
  const [revisado, setRevisado] = useState<CarritoRevisado | null>(null);
  const [avisos, setAvisos] = useState<string[]>([]);
  const [errores, setErrores] = useState<Record<string, string>>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, startEnvio] = useTransition();
  const [vuelta, setVuelta] = useState(0); // fuerza una nueva revisión del carrito
  const [revisadoPara, setRevisadoPara] = useState(""); // qué versión del carrito ya revisó el servidor
  const inicio = useRef(0);
  const formulario = useRef<HTMLFormElement>(null);

  const firma = items.map((i) => `${i.varianteId}:${i.cantidad}`).join(",");
  const version = `${firma}#${vuelta}`;
  const revisando = items.length > 0 && revisadoPara !== version;

  // Cada vez que cambia el carrito, el servidor confirma precios, stock y totales
  useEffect(() => {
    if (!listo) return;
    if (!inicio.current) inicio.current = Date.now();
    if (items.length === 0) return;
    let vigente = true;
    const t = setTimeout(async () => {
      try {
        const r = await revisarCarrito(items.map((i) => ({ varianteId: i.varianteId, cantidad: i.cantidad })));
        if (!vigente || !r) return;
        setRevisado(r);
        const nuevos: string[] = [];
        if (r.quitados.length) nuevos.push(`Ya no hay stock de: ${r.quitados.join(", ")}. Lo quitamos de tu carrito.`);
        for (const l of r.lineas) {
          const antes = items.find((i) => i.varianteId === l.varianteId);
          if (antes && antes.precio !== l.precio) nuevos.push(`${l.nombre}: el precio cambió a ${dinero(l.precio)}.`);
          if (l.aviso) nuevos.push(`${l.nombre} (talla ${l.talla}): ${l.aviso.toLowerCase()}, ajustamos la cantidad.`);
        }
        if (nuevos.length) setAvisos(nuevos);
        const cambio =
          r.quitados.length > 0 ||
          r.lineas.some((l) => {
            const i = items.find((x) => x.varianteId === l.varianteId);
            return !i || i.precio !== l.precio || i.cantidad !== l.cantidad || i.maximo !== l.maximo;
          });
        if (cambio) {
          carrito.actualizar(
            r.lineas.map(({ varianteId, slug, nombre, talla, precio, foto, cantidad, maximo }) => ({ varianteId, slug, nombre, talla, precio, foto, cantidad, maximo })),
          );
        }
      } catch {
        if (vigente) setErrorGeneral("No pudimos revisar tu carrito. Revisa tu conexión y recarga la página.");
      } finally {
        if (vigente) setRevisadoPara(version);
      }
    }, 250);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firma, listo, vuelta]);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const valor = (k: string) => String(f.get(k) ?? "");
    setErrorGeneral("");
    startEnvio(async () => {
      const r = await enviarPedido({
        nombre: valor("nombre"),
        telefono: valor("telefono"),
        ciudad: valor("ciudad"),
        direccion: valor("direccion"),
        referencia: valor("referencia"),
        notas: valor("notas"),
        sitio_web: valor("sitio_web"),
        inicio: inicio.current,
        items: items.map((i) => ({ varianteId: i.varianteId, cantidad: i.cantidad })),
      });
      if (r.ok) {
        carrito.vaciar();
        router.push(`/pedido/gracias/${r.id}`);
        return;
      }
      setErrores(r.campos ?? {});
      setErrorGeneral(r.error);
      // Si el problema fue de stock, vuelve a revisar el carrito
      if (/stock|disponible/i.test(r.error)) setVuelta((v) => v + 1);
      const primero = r.campos && Object.keys(r.campos)[0];
      if (primero) (formulario.current?.elements.namedItem(primero) as HTMLElement | null)?.focus();
    });
  }

  if (!listo) return <p className="py-20 text-center text-gris">Cargando tu carrito…</p>;

  if (items.length === 0) {
    return (
      <div className="bg-humo px-6 py-16 text-center">
        <p className="titulo text-4xl">Tu carrito está vacío</p>
        {avisos.map((a) => (
          <p key={a} className="mt-3 text-alerta">{a}</p>
        ))}
        <Link href="/catalogo" className="boton mt-6">Ver catálogo</Link>
      </div>
    );
  }

  const campo = (nombre: Campo, etiqueta: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{etiqueta}</span>
      <input
        name={nombre}
        aria-invalid={Boolean(errores[nombre])}
        aria-describedby={errores[nombre] ? `error-${nombre}` : undefined}
        onInput={() => errores[nombre] && setErrores((e) => ({ ...e, [nombre]: "" }))}
        className="h-12 w-full rounded-xl border border-linea px-4 outline-none focus:border-tinta focus:ring-1 focus:ring-tinta aria-[invalid=true]:border-alerta"
        {...props}
      />
      {errores[nombre] && (
        <span id={`error-${nombre}`} className="mt-1 block text-sm text-alerta">{errores[nombre]}</span>
      )}
    </label>
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_420px] lg:gap-16">
      {/* ---------- Datos de entrega ---------- */}
      <form ref={formulario} onSubmit={enviar} noValidate className="order-2 space-y-5 lg:order-1">
        <h2 className="titulo text-3xl">Datos de entrega</h2>
        {campo("nombre", "Nombre y apellido", { autoComplete: "name", required: true, maxLength: 80 })}
        {campo("telefono", "Celular (WhatsApp)", { type: "tel", inputMode: "tel", autoComplete: "tel", placeholder: "09XXXXXXXX", required: true, maxLength: 16 })}
        {campo("ciudad", "Ciudad", { autoComplete: "address-level2", placeholder: "Ej: Sangolquí", required: true, maxLength: 60 })}
        {campo("direccion", "Dirección", { autoComplete: "street-address", placeholder: "Calle principal, número y calle secundaria", required: true, maxLength: 200 })}
        {campo("referencia", "Referencia (opcional)", { placeholder: "Ej: casa blanca junto a la farmacia", maxLength: 200 })}
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold">Notas (opcional)</span>
          <textarea name="notas" rows={3} maxLength={500} placeholder="Algo que debamos saber" className="w-full rounded-xl border border-linea px-4 py-3 outline-none focus:border-tinta focus:ring-1 focus:ring-tinta" />
        </label>

        {/* Campo trampa para robots: las personas no lo ven */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            No llenar este campo
            <input name="sitio_web" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>

        <div className="rounded-2xl bg-humo p-5 text-sm">
          <p className="font-semibold">Forma de pago: transferencia bancaria</p>
          <p className="mt-1 text-gris">
            Tu pedido queda <strong className="text-tinta">sujeto a verificación de talla y stock</strong>. Te confirmamos por WhatsApp y recién ahí te
            enviamos los datos para transferir. <strong className="text-tinta">No pagas nada todavía.</strong>
          </p>
        </div>

        {errorGeneral && (
          <p role="alert" className="rounded-xl border border-alerta bg-alerta/5 p-4 text-sm font-medium text-alerta">
            {errorGeneral}
          </p>
        )}

        <button type="submit" disabled={enviando || revisando || !revisado} className="boton w-full py-4 text-base">
          {enviando ? "Enviando pedido…" : revisado ? `Hacer pedido · ${dinero(revisado.total)}` : "Revisando carrito…"}
        </button>
        <p className="text-center text-xs text-gris">
          Al hacer tu pedido aceptas nuestra <Link href="/privacidad" className="underline">política de privacidad</Link> y de{" "}
          <Link href="/cambios" className="underline">cambios</Link>.
        </p>
      </form>

      {/* ---------- Resumen ---------- */}
      <aside className="order-1 lg:order-2">
        <div className="rounded-2xl border border-linea p-5 lg:sticky lg:top-24">
          <h2 className="titulo mb-2 text-3xl">Resumen</h2>
          {avisos.length > 0 && (
            <div role="status" className="mb-3 space-y-1 rounded-xl bg-volt/40 p-3 text-sm">
              {avisos.map((a) => (
                <p key={a}>{a}</p>
              ))}
            </div>
          )}
          <ul className="divide-y divide-linea">
            {items.map((i) => (
              <li key={i.varianteId} className="flex gap-3 py-3">
                <div className="size-16 shrink-0 overflow-hidden bg-humo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {i.foto && <img src={i.foto} alt="" className="size-full object-cover" />}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex justify-between gap-2 text-sm">
                    <span className="font-semibold">{i.nombre}</span>
                    <span className="font-semibold whitespace-nowrap">{dinero(i.precio * i.cantidad)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gris">{i.talla === "Única" ? "Talla única" : `Talla ${i.talla}`}</span>
                    <div className="flex items-center gap-3">
                      <SelectorCantidad item={i} />
                      <button type="button" onClick={() => carrito.quitar(i.varianteId)} aria-label={`Quitar ${i.nombre}`} className="text-xl text-gris hover:text-tinta">
                        ×
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <dl className={`space-y-2 border-t border-linea pt-4 text-sm transition-opacity ${revisando ? "opacity-50" : ""}`} aria-busy={revisando}>
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{revisado ? dinero(revisado.subtotal) : "…"}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Envío</dt>
              <dd>{revisado ? (revisado.envio === 0 ? "Gratis" : dinero(revisado.envio)) : "…"}</dd>
            </div>
            {revisado && revisado.envio > 0 && (
              <p className="text-xs text-gris">Envío gratis en compras mayores a {dinero(revisado.envioGratisDesde)}.</p>
            )}
            <div className="flex justify-between border-t border-linea pt-3 text-lg font-bold">
              <dt>Total</dt>
              <dd>{revisado ? dinero(revisado.total) : "…"}</dd>
            </div>
          </dl>
        </div>
      </aside>
    </div>
  );
}
