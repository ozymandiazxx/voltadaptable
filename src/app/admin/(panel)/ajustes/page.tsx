import type { Metadata } from "next";
import { FormularioAjustes } from "@/components/admin/FormularioAjustes";
import { obtenerAjustesAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Ajustes" };

export default async function Ajustes() {
  const a = await obtenerAjustesAdmin();
  return (
    <div>
      <h1 className="titulo mb-5 text-5xl">Ajustes</h1>
      <FormularioAjustes
        inicial={{
          costo_envio: Number(a.costo_envio),
          envio_gratis_desde: Number(a.envio_gratis_desde),
          whatsapp: a.whatsapp ? "0" + a.whatsapp.slice(3) : "",
          datos_bancarios: a.datos_bancarios,
        }}
      />
    </div>
  );
}
