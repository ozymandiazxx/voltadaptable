"use client";

import { useState } from "react";
import type { Variante } from "@/lib/catalogo";
import type { TipoTalla } from "@/lib/tallas";
import { GuiaTallas } from "@/components/GuiaTallas";

type Props = { nombre: string; variantes: Variante[]; tipo: TipoTalla; whatsapp: string };

export function SelectorTalla({ nombre, variantes, tipo, whatsapp }: Props) {
  const unica = variantes.length === 1 && tipo === "unica";
  const [elegida, setElegida] = useState<Variante | null>(unica && variantes[0].stock > 0 ? variantes[0] : null);
  const [aviso, setAviso] = useState("");
  const disponible = variantes.some((v) => v.stock > 0);

  function consultar() {
    if (!elegida) {
      setAviso("Elige una talla primero");
      return;
    }
    const texto = `Hola, me interesa: ${nombre}${unica ? "" : `, talla ${elegida.talla}`}. ¿Está disponible?`;
    if (/^593\d{9}$/.test(whatsapp)) {
      window.open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    } else {
      setAviso("El WhatsApp de la tienda aún no está configurado");
    }
  }

  return (
    <div>
      {!unica && (
        <fieldset>
          <div className="mb-3 flex items-center justify-between">
            <legend className="font-semibold">Elige tu talla{tipo === "calzado" ? " (EU)" : ""}</legend>
            <GuiaTallas tipo={tipo} />
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
            {variantes.map((v) => {
              const agotada = v.stock <= 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={agotada}
                  aria-pressed={elegida?.id === v.id}
                  aria-label={agotada ? `Talla ${v.talla}, agotada` : `Talla ${v.talla}`}
                  onClick={() => {
                    setElegida(v);
                    setAviso("");
                  }}
                  className="h-12 rounded-lg border border-linea font-medium transition hover:border-tinta aria-pressed:border-tinta aria-pressed:bg-tinta aria-pressed:text-white disabled:cursor-not-allowed disabled:bg-humo disabled:text-gris/60 disabled:line-through disabled:hover:border-linea"
                >
                  {v.talla}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {elegida && elegida.stock > 0 && elegida.stock <= 2 && (
        <p className="mt-3 text-sm font-semibold text-alerta">¡Quedan solo {elegida.stock}!</p>
      )}

      <div className="mt-6 space-y-3">
        {/* Fase 2: botón "Agregar al carrito" */}
        <button type="button" onClick={consultar} disabled={!disponible} className="boton w-full py-4 text-base">
          {disponible ? "Consultar por WhatsApp" : "Agotado"}
        </button>
        <p role="status" className="min-h-5 text-center text-sm font-medium text-alerta">
          {aviso}
        </p>
      </div>
    </div>
  );
}
