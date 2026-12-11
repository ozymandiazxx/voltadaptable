"use client";

import { useState } from "react";
import type { Variante } from "@/lib/catalogo";
import type { TipoTalla } from "@/lib/tallas";
import { carrito } from "@/lib/carrito";
import { enlaceWhatsApp } from "@/lib/tienda";
import { GuiaTallas } from "@/components/GuiaTallas";

type Props = {
  producto: { slug: string; nombre: string; precio: number; foto: string };
  variantes: Variante[];
  tipo: TipoTalla;
  whatsapp: string;
};

export function SelectorTalla({ producto, variantes, tipo, whatsapp }: Props) {
  const unica = variantes.length === 1 && tipo === "unica";
  const [elegida, setElegida] = useState<Variante | null>(unica && variantes[0].stock > 0 ? variantes[0] : null);
  const [aviso, setAviso] = useState("");
  const disponible = variantes.some((v) => v.stock > 0);
  const consulta = enlaceWhatsApp(
    whatsapp,
    `Hola, me interesa: ${producto.nombre}${elegida && !unica ? `, talla ${elegida.talla}` : ""}. ¿Está disponible?`,
  );

  function agregar() {
    if (!elegida) {
      setAviso("Elige una talla primero");
      return;
    }
    setAviso("");
    carrito.agregar({
      varianteId: elegida.id,
      slug: producto.slug,
      nombre: producto.nombre,
      talla: elegida.talla,
      precio: producto.precio,
      foto: producto.foto,
      maximo: Math.min(elegida.stock, 10),
    });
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
        <button type="button" onClick={agregar} disabled={!disponible} className="boton w-full py-4 text-base">
          {disponible ? "Agregar al carrito" : "Agotado"}
        </button>
        {consulta && (
          <a
            href={consulta}
            target="_blank"
            rel="noopener noreferrer"
            className="boton w-full border border-linea bg-white py-4 text-base text-tinta hover:border-tinta"
          >
            {disponible ? "Preguntar por WhatsApp" : "Avísame si vuelve"}
          </a>
        )}
        <p role="status" className="min-h-5 text-center text-sm font-medium text-alerta">
          {aviso}
        </p>
      </div>
    </div>
  );
}
