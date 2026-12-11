import type { Metadata } from "next";
import { FormularioLogin } from "@/components/admin/FormularioLogin";
import { TIENDA } from "@/lib/tienda";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default async function Login({ searchParams }: PageProps<"/admin/login">) {
  const { error } = await searchParams;
  return (
    <main className="grid flex-1 place-items-center px-4 py-12">
      <div className="w-full max-w-sm">
        <p className="titulo text-center text-5xl">
          {TIENDA.nombre}
          <span className="text-volt [-webkit-text-stroke:1px_#111]">.</span>
        </p>
        <p className="mt-1 mb-8 text-center text-sm text-gris">Panel de administrador</p>
        <FormularioLogin aviso={error === "permiso" ? "Esta cuenta no tiene permiso de administrador." : ""} />
      </div>
    </main>
  );
}
