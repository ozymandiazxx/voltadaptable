"use client";

import { useRef } from "react";
import { GUIAS, type TipoTalla } from "@/lib/tallas";

export function GuiaTallas({ tipo }: { tipo: TipoTalla }) {
  const ref = useRef<HTMLDialogElement>(null);
  if (tipo === "unica") return null;
  const guia = GUIAS[tipo];

  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="text-sm font-semibold underline underline-offset-4">
        Guía de tallas
      </button>
      <dialog
        ref={ref}
        onClick={(e) => e.target === ref.current && ref.current.close()}
        className="m-auto w-[min(560px,calc(100%-32px))] rounded-2xl p-0 backdrop:bg-black/50"
        aria-labelledby="titulo-guia"
      >
        <div className="p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id="titulo-guia" className="titulo text-3xl">{guia.titulo}</h2>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Cerrar" className="-mt-1 text-3xl leading-none">
              ×
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-center text-sm">
              <thead>
                <tr className="bg-tinta text-white">
                  {guia.columnas.map((c) => (
                    <th key={c} scope="col" className="px-3 py-2 font-semibold">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {guia.filas.map((f) => (
                  <tr key={f[0]} className="border-b border-linea even:bg-humo">
                    {f.map((celda, i) => (
                      <td key={i} className={`px-3 py-2 ${i === 0 ? "font-semibold" : ""}`}>{celda}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gris">{guia.nota}</p>
        </div>
      </dialog>
    </>
  );
}
