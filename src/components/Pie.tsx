import Link from "next/link";
import { TIENDA, enlaceWhatsApp } from "@/lib/tienda";
import type { Ajustes } from "@/lib/catalogo";

export function Pie({ ajustes }: { ajustes: Ajustes | null }) {
  const wa = ajustes ? enlaceWhatsApp(ajustes.whatsapp, `Hola ${TIENDA.nombre}, tengo una consulta.`) : null;
  return (
    <footer className="mt-16 bg-tinta text-[#a8a8a8]">
      <div className="contenedor grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="titulo text-5xl text-white">
            {TIENDA.nombre}
            <span className="text-volt">.</span>
          </p>
          <p className="mt-3 max-w-sm text-sm">{TIENDA.descripcion}</p>
          {wa && (
            <a href={wa} target="_blank" rel="noopener noreferrer" className="boton mt-6 bg-volt text-tinta">
              Escríbenos por WhatsApp
            </a>
          )}
        </div>
        <nav aria-label="Tienda" className="text-sm">
          <p className="mb-3 font-semibold text-white">Tienda</p>
          <ul className="space-y-2">
            <li><Link href="/catalogo" className="hover:text-white">Catálogo</Link></li>
            <li><Link href="/ofertas" className="hover:text-white">Ofertas</Link></li>
          </ul>
        </nav>
        <nav aria-label="Ayuda" className="text-sm">
          <p className="mb-3 font-semibold text-white">Ayuda</p>
          <ul className="space-y-2">
            <li><Link href="/como-comprar" className="hover:text-white">Cómo comprar</Link></li>
            <li><Link href="/envios" className="hover:text-white">Envíos</Link></li>
            <li><Link href="/cambios" className="hover:text-white">Cambios y devoluciones</Link></li>
            <li><Link href="/privacidad" className="hover:text-white">Privacidad</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className="contenedor space-y-2 py-6 text-xs leading-relaxed">
          <p>{TIENDA.aviso}</p>
          <p>© {new Date().getFullYear()} {TIENDA.nombre} · {TIENDA.ciudad}. Precios en dólares, sujetos a disponibilidad.</p>
        </div>
      </div>
    </footer>
  );
}
