import { dinero } from "@/lib/tienda";

export function Precio({ precio, antes, className = "", grande = false }: { precio: number; antes: number | null; className?: string; grande?: boolean }) {
  const hayOferta = antes !== null && antes > precio;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 ${className}`}>
      <span className={`font-bold ${grande ? "text-2xl" : ""} ${hayOferta ? "text-alerta" : ""}`}>{dinero(precio)}</span>
      {hayOferta && (
        <s className={`text-gris ${grande ? "text-lg" : "text-sm"}`} aria-label={`Antes ${dinero(antes)}`}>
          {dinero(antes)}
        </s>
      )}
    </p>
  );
}
