"use client";

import { useActionState } from "react";
import { iniciarSesion } from "@/app/admin/acciones";

export function FormularioLogin({ aviso }: { aviso: string }) {
  const [estado, accion, cargando] = useActionState(iniciarSesion, undefined);
  const error = estado?.error || aviso;

  return (
    <form action={accion} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Correo</span>
        <input name="email" type="email" autoComplete="email" required className="h-12 w-full rounded-xl border border-linea px-4 outline-none focus:border-tinta" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-semibold">Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required className="h-12 w-full rounded-xl border border-linea px-4 outline-none focus:border-tinta" />
      </label>
      {error && (
        <p role="alert" className="text-sm font-medium text-alerta">
          {error}
        </p>
      )}
      <button disabled={cargando} className="boton w-full py-3.5">
        {cargando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
