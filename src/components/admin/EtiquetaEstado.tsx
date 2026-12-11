const COLORES: Record<string, string> = {
  nuevo: "bg-volt text-tinta",
  confirmado: "bg-sky-100 text-sky-900",
  pagado: "bg-emerald-100 text-emerald-900",
  entregado: "bg-tinta text-white",
  cancelado: "bg-linea text-gris",
};

export function EtiquetaEstado({ estado }: { estado: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${COLORES[estado] ?? "bg-humo"}`}>{estado}</span>
  );
}
