import Link from "next/link";
import type { ReactNode } from "react";
import { cerrarSesion } from "@/app/admin/acciones";
import { NavAdmin } from "@/components/admin/NavAdmin";
import { exigirAdmin } from "@/lib/supabase/sesion";
import { TIENDA } from "@/lib/tienda";

export default async function LayoutPanel({ children }: { children: ReactNode }) {
  const { usuario } = await exigirAdmin();

  return (
    <>
      <header className="sticky top-0 z-30 bg-tinta text-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/admin" className="titulo text-2xl">
            {TIENDA.nombre}
            <span className="text-volt">.</span> <span className="font-sans text-xs font-semibold tracking-wider text-white/60 normal-case">Panel</span>
          </Link>
          <NavAdmin variante="arriba" />
          <div className="flex items-center gap-3 text-sm">
            <Link href="/" target="_blank" className="hidden text-white/70 hover:text-white sm:inline">Ver tienda ↗</Link>
            <form action={cerrarSesion}>
              <button className="rounded-full border border-white/25 px-3 py-1.5 hover:bg-white/10" title={usuario.email}>
                Salir
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-28 md:pb-12">{children}</main>
      <NavAdmin variante="abajo" />
    </>
  );
}
