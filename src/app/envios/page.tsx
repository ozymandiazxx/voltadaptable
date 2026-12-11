import type { Metadata } from "next";
import { PaginaInfo } from "@/components/PaginaInfo";
import { obtenerAjustes } from "@/lib/catalogo";
import { dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Envíos" };

// ✏️ Revisa los tiempos de entrega y ajústalos a tu realidad.
export default async function Envios() {
  const a = await obtenerAjustes();
  return (
    <PaginaInfo titulo="Envíos" intro="Enviamos desde Sangolquí a todo el Ecuador.">
      <h2>Costo</h2>
      <ul>
        <li>
          <strong>{dinero(a.costoEnvio)}</strong> a cualquier ciudad del Ecuador.
        </li>
        <li>
          <strong>Gratis</strong> en compras mayores a {dinero(a.envioGratisDesde)}.
        </li>
      </ul>
      <h2>Tiempos de entrega</h2>
      <ul>
        <li>Sangolquí, Valle de los Chillos y Quito: de 1 a 2 días hábiles.</li>
        <li>Resto del país: de 2 a 4 días hábiles, por empresa de courier.</li>
      </ul>
      <p>Los tiempos cuentan desde que confirmamos tu pago. Te enviamos el número de guía por WhatsApp para que sigas tu paquete.</p>
      <h2>Antes de recibir</h2>
      <ul>
        <li>Revisa que tu dirección y teléfono estén completos y correctos.</li>
        <li>Agrega una referencia (color de casa, local cercano) para que el courier te encuentre rápido.</li>
        <li>Al recibir, revisa el paquete. Si llega dañado, tómale fotos y escríbenos ese mismo día.</li>
      </ul>
    </PaginaInfo>
  );
}
