import type { Metadata } from "next";
import Link from "next/link";
import { PaginaInfo } from "@/components/PaginaInfo";
import { obtenerAjustes } from "@/lib/catalogo";
import { dinero } from "@/lib/tienda";

export const metadata: Metadata = { title: "Cómo comprar" };

export default async function ComoComprar() {
  const a = await obtenerAjustes();
  return (
    <PaginaInfo titulo="Cómo comprar" intro="Sin crear cuenta y sin pagar en línea. Así funciona:">
      <ol>
        <li>
          <strong>Elige tu producto y tu talla</strong> en el <Link href="/catalogo">catálogo</Link> y agrégalo al carrito. Si tienes dudas
          con la talla, revisa la guía de tallas de cada producto.
        </li>
        <li>
          <strong>Completa tus datos:</strong> nombre, teléfono, ciudad y dirección de entrega. Recibirás un número de pedido.
        </li>
        <li>
          <strong>Envíanos el resumen por WhatsApp.</strong> Se abre solo con tu pedido listo para enviar.
        </li>
        <li>
          <strong>Te confirmamos la disponibilidad</strong> y te enviamos los datos para la transferencia bancaria.
        </li>
        <li>
          <strong>Transfiere y mándanos el comprobante</strong> por WhatsApp con tu número de pedido.
        </li>
        <li>
          <strong>Despachamos tu pedido.</strong> Envío de {dinero(a.costoEnvio)} a todo el Ecuador, gratis en compras mayores a{" "}
          {dinero(a.envioGratisDesde)}. Más información en <Link href="/envios">envíos</Link>.
        </li>
      </ol>
      <h2>Forma de pago</h2>
      <p>
        Por ahora aceptamos <strong>transferencia o depósito bancario</strong>. Muy pronto podrás pagar también con tarjeta.
      </p>
      <h2>¿Son originales?</h2>
      <p>
        Sí. Todos nuestros productos son <strong>100% originales y nuevos</strong>. Los compramos en tiendas outlet y revisamos cada pieza
        antes de venderla. Somos un vendedor independiente, no una tienda oficial de las marcas.
      </p>
    </PaginaInfo>
  );
}
