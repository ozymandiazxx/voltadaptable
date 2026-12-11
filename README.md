# VOLTA · Tienda web

Tienda de zapatillas, ropa y accesorios deportivos originales (vendedor independiente, Sangolquí, Ecuador).

- **Web:** Next.js 16 + TypeScript + Tailwind CSS
- **Base de datos, inicio de sesión y fotos:** Supabase (plan gratuito)
- **Publicación:** Cloudflare (plan gratuito, permite uso comercial). Se configura en la fase 4.

---

## Instalación paso a paso

### 1. Programas necesarios
- **Node.js LTS**: <https://nodejs.org> (instalar con las opciones por defecto).
- **Git**: <https://git-scm.com> (ya lo tienes).
- **VS Code**, para abrir el proyecto.

### 2. Descargar las dependencias
Abre la carpeta del proyecto en VS Code, abre la terminal (menú **Terminal → New Terminal**) y escribe:

```bash
npm install
```

### 3. Crear la base de datos en Supabase
1. Entra a <https://supabase.com>, crea una cuenta gratuita y pulsa **New project**.
   - **Name:** `volta`
   - **Database password:** inventa una contraseña segura y **guárdala**.
   - **Region:** *South America (São Paulo)*, la más cercana a Ecuador.
2. Espera unos 2 minutos a que el proyecto esté listo.
3. En el menú izquierdo entra a **SQL Editor**, pulsa **New query**, pega **todo** el contenido de
   [`supabase/01_esquema.sql`](supabase/01_esquema.sql) y pulsa **Run**. Debe decir *Success*.
4. Repite con [`supabase/02_productos_ejemplo.sql`](supabase/02_productos_ejemplo.sql) (los productos de ejemplo).
5. Repite con [`supabase/03_panel.sql`](supabase/03_panel.sql) (funciones del panel de administrador).

### 3b. Crear tu usuario de administrador
1. En Supabase: **Authentication → Users → Add user → Create new user**. Escribe tu correo y una
   contraseña segura y marca **Auto Confirm User**.
2. Abre [`supabase/04_hacerme_admin.sql`](supabase/04_hacerme_admin.sql), cambia `TU-CORREO@ejemplo.com`
   por tu correo, pégalo en el **SQL Editor** y pulsa **Run**. Debe decir *1 row*.
3. **Importante:** en **Authentication → Sign In / Providers** desactiva **Allow new users to sign up**, para
   que nadie más pueda crearse una cuenta. (Aunque alguien lo lograra, no tendría permiso de administrador.)

### 4. Conectar la tienda con Supabase
1. En Supabase pulsa el botón **Connect** (arriba) o entra a **Project Settings → API Keys**.
2. Copia el archivo `.env.example`, renombra la copia a **`.env.local`** y completa:
   - `NEXT_PUBLIC_SUPABASE_URL`: la **Project URL** (`https://xxxx.supabase.co`).
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: la **Publishable key** (empieza con `sb_publishable_`).
   - `SUPABASE_SECRET_KEY`: la **Secret key** (empieza con `sb_secret_`). Solo la usa el servidor para guardar pedidos.

> `.env.local` contiene tus claves y **nunca se sube a Git**.
> **Nunca** pegues la clave *secret* (`sb_secret_…`) en un archivo que empiece con `NEXT_PUBLIC_`.

### 5. Abrir la tienda en tu PC
```bash
npm run dev
```
Abre <http://localhost:3000> en el navegador. Para detener el servidor, pulsa **Ctrl + C** en la terminal.

El panel de administrador está en <http://localhost:3000/admin>.

---

## Panel de administrador (`/admin`)

| Sección | Qué haces ahí |
|---|---|
| **Inicio** | Pedidos nuevos por confirmar, ventas y ganancia del mes, tallas con la última unidad |
| **Pedidos** | Ver cada pedido, cambiar su estado y escribirle al cliente por WhatsApp con mensajes listos |
| **Productos** | Crear, editar, ocultar o borrar productos; fotos desde el celular; stock por talla; costo y ganancia |
| **Ganancias** | Ganancia por mes y por pedido (solo pedidos pagados y entregados) |
| **Ajustes** | Tu WhatsApp, costo de envío, monto para envío gratis y datos bancarios |

**Estados de un pedido:** nuevo → confirmado → pagado → entregado (o cancelado).
- Al **confirmar** (o marcar pagado directamente) se **descuenta el stock**. Si ya no hay stock de una talla, no deja confirmar.
- Al **cancelar** se **devuelve el stock** que se había descontado.
- Los **datos bancarios** solo se envían en el mensaje "Confirmar y enviar datos bancarios": nunca se muestran en la tienda.

---

## Estructura del proyecto

| Carpeta / archivo | Qué contiene |
|---|---|
| `src/app/(tienda)/` | Las páginas de la tienda (portada, catálogo, producto, pedido, ayuda) |
| `src/app/admin/` | El panel de administrador |
| `src/proxy.ts` | Protege el panel: sin sesión, manda al inicio de sesión |
| `src/components/` | Piezas reutilizables (tarjeta de producto, galería, filtros…) |
| `src/lib/tienda.ts` | Nombre de la tienda, aviso legal y textos generales |
| `src/lib/tallas.ts` | Guías de tallas |
| `supabase/` | Archivos SQL de la base de datos |
| `public/ejemplos/` | Dibujos usados como fotos de los productos de ejemplo |
| `muestra/` | La primera muestra en HTML (solo como referencia) |

## Cómo funciona la base de datos

- **Tablas:** `categorias`, `productos`, `producto_costos` (solo admin), `variantes` (talla + stock), `fotos`,
  `ajustes` (envío, WhatsApp, datos bancarios), `pedidos`, `pedido_items`, `administradores`.
- **Seguridad (RLS):** activada en todas las tablas. Los clientes solo pueden **leer** productos visibles.
  No pueden ver costos, pedidos ni datos de otros clientes.
- **Pedidos:** se crean con la función `crear_pedido`, que calcula precios y totales **en el servidor**.
- **Stock:** se descuenta al **confirmar** el pedido, se devuelve al **cancelarlo** y nunca queda negativo.
- **Envío:** $6 a todo el país; gratis si el subtotal es mayor a $120 (editable en la tabla `ajustes`).

## Cómo funciona un pedido

1. El cliente agrega productos al carrito (se guarda en su navegador aunque cierre la página).
2. En `/pedido` el **servidor** revisa precios, stock y calcula envío y total. Si alguien cambia precios
   en su navegador, el servidor los corrige.
3. Al enviar, se valida el formulario y se guarda el pedido con su número (#1001, #1002…), en estado **nuevo**.
4. El cliente ve la página de "Gracias" y envía el resumen por WhatsApp.
5. El pedido queda **sujeto a verificación de talla y stock**. Los datos bancarios se envían solo después de confirmar.

**Protección contra pedidos basura:** campo trampa invisible para robots, tiempo mínimo para llenar el formulario,
máximo 3 pedidos por teléfono y 5 por conexión cada hora.

## Textos que debes revisar
- `src/app/envios/page.tsx`: tiempos de entrega.
- `src/app/cambios/page.tsx`: política de cambios.
- `src/lib/tienda.ts`: descripción y aviso de vendedor independiente.

## Comandos útiles
| Comando | Para qué |
|---|---|
| `npm run dev` | Abrir la tienda en tu PC mientras trabajas |
| `npm run build` | Comprobar que todo compila antes de publicar |
| `npm run lint` | Revisar errores comunes en el código |
