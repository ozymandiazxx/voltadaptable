import type { Metadata } from "next";
import { FormularioPedido } from "@/components/FormularioPedido";

export const metadata: Metadata = { title: "Tu pedido", robots: { index: false } };

export default function Pedido() {
  return (
    <div className="contenedor py-8 md:py-12">
      <h1 className="titulo mb-8 text-6xl md:text-8xl">Tu pedido</h1>
      <FormularioPedido />
    </div>
  );
}
