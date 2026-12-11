// Se muestra solo mientras no existan las claves de Supabase en .env.local
export function FaltaConfigurar() {
  return (
    <div className="contenedor py-16">
      <div className="mx-auto max-w-xl rounded-2xl border-2 border-dashed border-tinta p-8">
        <h1 className="titulo text-4xl">Falta conectar la base de datos</h1>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-[#333]">
          <li>Copia el archivo <code className="bg-humo px-1">.env.example</code> y renómbralo a <code className="bg-humo px-1">.env.local</code>.</li>
          <li>Pega ahí la URL y la clave pública de tu proyecto de Supabase.</li>
          <li>Detén el servidor (Ctrl + C) y vuelve a ejecutar <code className="bg-humo px-1">npm run dev</code>.</li>
        </ol>
        <p className="mt-4 text-sm text-gris">Los pasos completos están en el archivo README.md.</p>
      </div>
    </div>
  );
}
