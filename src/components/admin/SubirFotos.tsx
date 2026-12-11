"use client";

import { useRef, useState } from "react";
import { supabaseNavegador } from "@/lib/supabase/navegador";

const LADO_MAXIMO = 1600; // px: suficiente para verse nítida y liviana en el celular

/** Reduce la foto en el propio celular antes de subirla (de ~4 MB a ~200 KB). */
async function comprimir(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  const webp = await new Promise<Blob | null>((r) => lienzo.toBlob(r, "image/webp", 0.82));
  if (webp && webp.type === "image/webp") return webp;
  // Algunos iPhone antiguos no generan WebP: se usa JPG
  return new Promise<Blob>((r, f) => lienzo.toBlob((b) => (b ? r(b) : f(new Error("No se pudo procesar la foto"))), "image/jpeg", 0.85));
}

type Props = { fotos: string[]; onChange: (fotos: string[]) => void; urlFoto: (ruta: string) => string };

export function SubirFotos({ fotos, onChange, urlFoto }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState("");

  async function elegir(archivos: FileList | null) {
    if (!archivos?.length) return;
    setError("");
    const lista = [...archivos].slice(0, 10 - fotos.length);
    setSubiendo(lista.length);
    const supabase = supabaseNavegador();
    const nuevas: string[] = [];
    for (const archivo of lista) {
      try {
        if (!archivo.type.startsWith("image/")) throw new Error(`"${archivo.name}" no es una imagen`);
        const blob = await comprimir(archivo);
        const ruta = `${crypto.randomUUID()}.${blob.type === "image/webp" ? "webp" : "jpg"}`;
        const { error } = await supabase.storage.from("productos").upload(ruta, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) throw new Error(error.message);
        nuevas.push(ruta);
      } catch (e) {
        setError(e instanceof Error ? `No se pudo subir una foto: ${e.message}` : "No se pudo subir una foto");
      } finally {
        setSubiendo((n) => n - 1);
      }
    }
    onChange([...fotos, ...nuevas]);
    if (entrada.current) entrada.current.value = "";
  }

  const mover = (i: number, d: number) => {
    const copia = [...fotos];
    [copia[i], copia[i + d]] = [copia[i + d], copia[i]];
    onChange(copia);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {fotos.map((f, i) => (
          <div key={f} className="relative aspect-square overflow-hidden rounded-xl bg-humo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={urlFoto(f)} alt={`Foto ${i + 1}`} className="size-full object-cover" />
            {i === 0 && <span className="absolute top-1.5 left-1.5 rounded bg-tinta px-1.5 py-0.5 text-[10px] font-bold text-white">PRINCIPAL</span>}
            <div className="absolute inset-x-1 bottom-1 flex justify-between">
              <div className="flex gap-1">
                {i > 0 && (
                  <button type="button" onClick={() => mover(i, -1)} aria-label={`Mover foto ${i + 1} antes`} className="grid size-7 place-items-center rounded-full bg-white/90 text-sm shadow">←</button>
                )}
                {i < fotos.length - 1 && (
                  <button type="button" onClick={() => mover(i, 1)} aria-label={`Mover foto ${i + 1} después`} className="grid size-7 place-items-center rounded-full bg-white/90 text-sm shadow">→</button>
                )}
              </div>
              <button
                type="button"
                onClick={() => onChange(fotos.filter((x) => x !== f))}
                aria-label={`Quitar foto ${i + 1}`}
                className="grid size-7 place-items-center rounded-full bg-white/90 text-alerta shadow"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
        {Array.from({ length: subiendo }).map((_, i) => (
          <div key={`s${i}`} className="grid aspect-square animate-pulse place-items-center rounded-xl bg-linea text-xs text-gris">Subiendo…</div>
        ))}
        {fotos.length + subiendo < 10 && (
          <button
            type="button"
            onClick={() => entrada.current?.click()}
            className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-linea text-center text-sm font-semibold text-gris hover:border-tinta hover:text-tinta"
          >
            <span>
              <span className="block text-3xl leading-none">+</span>
              Agregar fotos
            </span>
          </button>
        )}
      </div>
      <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={(e) => elegir(e.target.files)} />
      <p className="mt-2 text-xs text-gris">Desde el celular puedes tomar la foto o elegirla de la galería. La primera es la principal. Máximo 10.</p>
      {error && <p role="alert" className="mt-2 text-sm text-alerta">{error}</p>}
    </div>
  );
}
