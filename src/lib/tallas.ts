export type TipoTalla = "calzado" | "ropa" | "unica";

const ORDEN_ROPA = ["XS", "S", "M", "L", "XL", "XXL"];

/** Ordena tallas: números de calzado de menor a mayor, luego ropa XS→XXL, luego el resto. */
export function compararTallas(a: string, b: string): number {
  const na = Number(a.replace(",", ".")), nb = Number(b.replace(",", "."));
  const ea = !Number.isNaN(na), eb = !Number.isNaN(nb);
  if (ea && eb) return na - nb;
  if (ea !== eb) return ea ? -1 : 1;
  const ra = ORDEN_ROPA.indexOf(a.toUpperCase()), rb = ORDEN_ROPA.indexOf(b.toUpperCase());
  if (ra !== -1 && rb !== -1) return ra - rb;
  if ((ra === -1) !== (rb === -1)) return ra === -1 ? 1 : -1;
  return a.localeCompare(b, "es");
}

export const GUIAS: Record<Exclude<TipoTalla, "unica">, { titulo: string; nota: string; columnas: string[]; filas: string[][] }> = {
  calzado: {
    titulo: "Guía de tallas · Calzado",
    nota: "Mide tu pie de talón a la punta del dedo más largo, parado y con media. Si estás entre dos tallas, elige la mayor.",
    columnas: ["EU", "US Hombre", "US Mujer", "Largo del pie (cm)"],
    filas: [
      ["36", "4", "5.5", "22.5"],
      ["37", "5", "6.5", "23.5"],
      ["38", "5.5", "7", "24"],
      ["39", "6.5", "8", "24.5"],
      ["40", "7", "8.5", "25"],
      ["41", "8", "9.5", "26"],
      ["42", "8.5", "10", "26.5"],
      ["43", "9.5", "11", "27.5"],
      ["44", "10", "11.5", "28"],
      ["45", "11", "12.5", "29"],
    ],
  },
  ropa: {
    titulo: "Guía de tallas · Ropa",
    nota: "Medidas del cuerpo en centímetros. Las tallas pueden variar un poco entre marcas; si tienes dudas, escríbenos.",
    columnas: ["Talla", "Pecho", "Cintura", "Cadera"],
    filas: [
      ["XS", "80–88", "65–73", "80–88"],
      ["S", "88–96", "73–81", "88–96"],
      ["M", "96–104", "81–89", "96–104"],
      ["L", "104–112", "89–97", "104–112"],
      ["XL", "112–124", "97–109", "112–120"],
      ["XXL", "124–136", "109–121", "120–128"],
    ],
  },
};
