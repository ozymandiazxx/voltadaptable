"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="contenedor py-20 text-center">
      <h1 className="titulo text-6xl">Algo falló</h1>
      <p className="mx-auto mt-4 max-w-md text-gris">No pudimos cargar esta página. Revisa tu conexión e inténtalo de nuevo.</p>
      <button type="button" onClick={reset} className="boton mt-8">
        Reintentar
      </button>
    </div>
  );
}
