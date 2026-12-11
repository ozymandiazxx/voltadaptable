import type { Metadata } from "next";
import { PaginaInfo } from "@/components/PaginaInfo";
import { TIENDA } from "@/lib/tienda";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <PaginaInfo
      titulo="Privacidad"
      intro={`Cómo ${TIENDA.nombre} cuida tus datos personales, conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador.`}
    >
      <h2>Qué datos pedimos</h2>
      <p>Solo los necesarios para tu pedido: nombre, teléfono, ciudad, dirección de entrega y, si quieres, una referencia o nota.</p>
      <h2>Para qué los usamos</h2>
      <ul>
        <li>Confirmar tu pedido y coordinar el pago y la entrega.</li>
        <li>Contactarte por WhatsApp o llamada sobre ese pedido, un cambio o una garantía.</li>
      </ul>
      <p>
        <strong>No vendemos ni compartimos tus datos</strong> con nadie, salvo con la empresa de courier que entrega tu paquete (nombre,
        teléfono y dirección).
      </p>
      <h2>Dónde se guardan</h2>
      <p>
        En una base de datos protegida a la que solo accede el administrador de la tienda. Los guardamos mientras sean necesarios para
        atender tu pedido, cambios y obligaciones contables.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedirnos en cualquier momento ver, corregir o eliminar tus datos. Escríbenos por WhatsApp y lo hacemos en un plazo máximo de
        15 días.
      </p>
      <h2>Cookies</h2>
      <p>
        No usamos cookies de publicidad ni de rastreo. Tu carrito se guarda solo en tu propio navegador para que no lo pierdas al cerrar la
        página.
      </p>
    </PaginaInfo>
  );
}
