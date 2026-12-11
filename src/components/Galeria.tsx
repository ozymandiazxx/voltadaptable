"use client";

import { useRef, useState } from "react";
import type { Foto } from "@/lib/catalogo";

export function Galeria({ fotos, nombre }: { fotos: Foto[]; nombre: string }) {
  const [actual, setActual] = useState(0);
  const tira = useRef<HTMLDivElement>(null);

  if (fotos.length === 0) {
    return <div className="grid aspect-square place-items-center bg-humo text-gris">Sin fotos</div>;
  }

  function ir(i: number) {
    const el = tira.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  }

  return (
    <div className="md:sticky md:top-24">
      {/* Fotos: deslizar con el dedo en celular */}
      <div className="relative">
        <div
          ref={tira}
          onScroll={(e) => setActual(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
          className="flex snap-x snap-mandatory overflow-x-auto bg-humo [scrollbar-width:none]"
          aria-roledescription="carrusel"
          aria-label={`Fotos de ${nombre}`}
        >
          {fotos.map((f, i) => (
            <div key={f.url} className="aspect-square w-full shrink-0 snap-center" aria-roledescription="foto" aria-label={`${i + 1} de ${fotos.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt={`${f.alt} – foto ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} className="size-full object-cover" />
            </div>
          ))}
        </div>
        {fotos.length > 1 && (
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden" aria-hidden="true">
            {fotos.map((f, i) => (
              <span key={f.url} className={`h-1.5 rounded-full transition-all ${i === actual ? "w-6 bg-tinta" : "w-1.5 bg-tinta/30"}`} />
            ))}
          </div>
        )}
      </div>
      {/* Miniaturas en computadora */}
      {fotos.length > 1 && (
        <div className="mt-3 hidden gap-3 md:flex">
          {fotos.map((f, i) => (
            <button
              key={f.url}
              type="button"
              onClick={() => ir(i)}
              aria-label={`Ver foto ${i + 1}`}
              aria-current={i === actual}
              className="size-20 overflow-hidden bg-humo ring-tinta transition aria-[current=true]:ring-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.url} alt="" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
