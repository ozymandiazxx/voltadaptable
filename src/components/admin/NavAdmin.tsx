"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ENLACES = [
  { href: "/admin", texto: "Inicio", icono: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/admin/pedidos", texto: "Pedidos", icono: "M6 7h12l1 13H5L6 7Zm3 0V6a3 3 0 0 1 6 0v1" },
  { href: "/admin/productos", texto: "Productos", icono: "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10" },
  { href: "/admin/ganancias", texto: "Ganancias", icono: "M4 19h16M7 15l4-4 3 3 5-6" },
  { href: "/admin/ajustes", texto: "Ajustes", icono: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z" },
];

export function NavAdmin({ variante }: { variante: "arriba" | "abajo" }) {
  const ruta = usePathname();
  const activo = (href: string) => (href === "/admin" ? ruta === "/admin" : ruta.startsWith(href));

  if (variante === "arriba") {
    return (
      <nav aria-label="Panel" className="hidden items-center gap-1 md:flex">
        {ENLACES.map((e) => (
          <Link
            key={e.href}
            href={e.href}
            aria-current={activo(e.href) ? "page" : undefined}
            className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-white/70 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-tinta"
          >
            {e.texto}
          </Link>
        ))}
      </nav>
    );
  }

  // Barra inferior en el celular, al alcance del pulgar
  return (
    <nav aria-label="Panel" className="fixed inset-x-0 bottom-0 z-30 border-t border-linea bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="grid grid-cols-5">
        {ENLACES.map((e) => (
          <li key={e.href}>
            <Link
              href={e.href}
              aria-current={activo(e.href) ? "page" : undefined}
              className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-gris aria-[current=page]:text-tinta"
            >
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
                <path d={e.icono} />
              </svg>
              {e.texto}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
