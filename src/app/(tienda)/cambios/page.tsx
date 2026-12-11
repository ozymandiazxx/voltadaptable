import type { Metadata } from "next";
import { PaginaInfo } from "@/components/PaginaInfo";

export const metadata: Metadata = { title: "Cambios y devoluciones" };

// ✏️ Revisa esta política y ajústala a cómo trabajas.
export default function Cambios() {
  return (
    <PaginaInfo titulo="Cambios y devoluciones" intro="Queremos que te quede perfecto. Si no, lo solucionamos.">
      <h2>Cambios de talla o modelo</h2>
      <ul>
        <li>Puedes pedir un cambio dentro de los <strong>7 días</strong> siguientes a recibir tu pedido.</li>
        <li>El producto debe estar <strong>sin uso</strong>, con sus etiquetas y en su caja o empaque original.</li>
        <li>El cambio depende de que tengamos stock de la talla o modelo que quieres.</li>
        <li>El envío del cambio corre por tu cuenta, salvo que el error haya sido nuestro.</li>
      </ul>
      <h2>Derecho de devolución</h2>
      <p>
        Como compraste a distancia, tienes derecho a devolver el producto dentro de los <strong>3 días</strong> posteriores a recibirlo,
        según la Ley Orgánica de Defensa del Consumidor, siempre que esté en el mismo estado en que lo recibiste. Te devolvemos el valor
        del producto por transferencia.
      </p>
      <h2>Productos con fallas</h2>
      <p>
        Si tu producto llega con algún defecto de fábrica, escríbenos con fotos dentro de los 7 días de recibirlo. Lo cambiamos o te
        devolvemos tu dinero, y nosotros cubrimos el envío.
      </p>
      <h2>Cómo pedir un cambio</h2>
      <p>Escríbenos por WhatsApp con tu número de pedido, el motivo y fotos del producto. Te respondemos en menos de 24 horas.</p>
    </PaginaInfo>
  );
}
