// Datos generales de la tienda. Los que cambian seguido (WhatsApp, envío,
// datos bancarios) se editan desde el panel y viven en la tabla "ajustes".
export const TIENDA = {
  nombre: "VOLTA",
  lema: "Muévete en original.",
  ciudad: "Sangolquí, Ecuador",
  descripcion:
    "Zapatillas, ropa y accesorios deportivos 100% originales. Envíos a todo el Ecuador desde Sangolquí.",
  aviso:
    "VOLTA es un vendedor independiente. No somos tienda oficial ni estamos afiliados, patrocinados o autorizados por Nike, Adidas, Puma, New Balance ni otras marcas. Las marcas mencionadas pertenecen a sus propietarios y se usan solo para identificar productos originales.",
} as const;

export function dinero(valor: number): string {
  return "$" + valor.toFixed(2).replace(/\.00$/, "");
}

export function enlaceWhatsApp(numero: string, mensaje: string): string | null {
  if (!/^593\d{9}$/.test(numero)) return null;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

export function descuento(precio: number, antes: number | null): number | null {
  if (!antes || antes <= precio) return null;
  return Math.round((1 - precio / antes) * 100);
}
