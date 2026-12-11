import Link from "next/link";

export default function NoEncontrado() {
  return (
    <div className="contenedor py-20 text-center">
      <p className="titulo text-[120px] text-volt [-webkit-text-stroke:2px_#111]">404</p>
      <h1 className="titulo text-5xl">No encontramos esta página</h1>
      <p className="mx-auto mt-4 max-w-md text-gris">Puede que el producto ya no esté disponible.</p>
      <Link href="/catalogo" className="boton mt-8">
        Ver catálogo
      </Link>
    </div>
  );
}
