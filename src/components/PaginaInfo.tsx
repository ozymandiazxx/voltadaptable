import type { ReactNode } from "react";

export function PaginaInfo({ titulo, intro, children }: { titulo: string; intro?: string; children: ReactNode }) {
  return (
    <div className="contenedor py-10 md:py-16">
      <h1 className="titulo animate-entrar text-6xl md:text-8xl">{titulo}</h1>
      {intro && <p className="mt-4 max-w-2xl text-lg text-gris">{intro}</p>}
      <div className="prosa mt-8">{children}</div>
    </div>
  );
}
