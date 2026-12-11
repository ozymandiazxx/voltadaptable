"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export function MenuMovil({ enlaces }: { enlaces: { href: string; texto: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const ruta = usePathname();

  // Cierra el menú al navegar
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [ruta]);

  return (
    <details ref={ref} className="group md:hidden">
      <summary aria-label="Abrir menú" className="grid size-10 cursor-pointer place-items-center rounded-full hover:bg-humo">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M4 7h16M4 12h16M4 17h16" className="group-open:hidden" />
          <path d="M6 6l12 12M18 6 6 18" className="hidden group-open:block" />
        </svg>
      </summary>
      <nav
        aria-label="Menú"
        className="animate-entrar absolute inset-x-0 top-full z-40 h-[calc(100dvh-4rem)] overflow-y-auto border-t border-linea bg-white px-4 pt-4 pb-10"
      >
        <ul className="flex flex-col">
          {enlaces.map((e) => (
            <li key={e.href} className="border-b border-linea">
              <Link href={e.href} onClick={() => ref.current && (ref.current.open = false)} className="titulo block py-4 text-4xl">
                {e.texto}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
