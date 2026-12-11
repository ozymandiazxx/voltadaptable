"use client";

import { useRouter } from "next/navigation";
import { useOptimistic, useTransition } from "react";
import { cambiarVisibilidad } from "@/app/admin/acciones";

export function InterruptorVisible({ id, visible }: { id: string; visible: boolean }) {
  const router = useRouter();
  const [pendiente, startTransition] = useTransition();
  const [valor, setValor] = useOptimistic(visible);

  return (
    <button
      type="button"
      role="switch"
      aria-checked={valor}
      aria-label={valor ? "Visible en la tienda (tocar para ocultar)" : "Oculto (tocar para mostrar)"}
      disabled={pendiente}
      onClick={() =>
        startTransition(async () => {
          setValor(!valor);
          const r = await cambiarVisibilidad(id, !valor);
          if (!r.ok) alert(r.error);
          router.refresh();
        })
      }
      className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-gris"
    >
      <span className="hidden sm:inline">{valor ? "Visible" : "Oculto"}</span>
      <span className={`relative h-6 w-10 rounded-full transition ${valor ? "bg-emerald-500" : "bg-linea"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${valor ? "left-[18px]" : "left-0.5"}`} />
      </span>
    </button>
  );
}
