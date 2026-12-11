-- =====================================================================
--  VOLTA · Esquema de la base de datos
--  Cómo usarlo: Supabase → SQL Editor → New query → pega TODO este
--  archivo → Run. Se ejecuta una sola vez, en un proyecto nuevo.
-- =====================================================================

-- ---------- Tipos ----------------------------------------------------
create type public.estado_pedido as enum ('nuevo', 'confirmado', 'pagado', 'entregado', 'cancelado');
create type public.tipo_talla    as enum ('calzado', 'ropa', 'unica');
create type public.forma_pago    as enum ('transferencia', 'tarjeta');

-- ---------- Tablas ---------------------------------------------------
create table public.categorias (
  id      smallint generated always as identity primary key,
  nombre  text not null unique check (char_length(nombre) between 2 and 40),
  slug    text not null unique check (slug ~ '^[a-z0-9-]+$'),
  orden   smallint not null default 0
);

create table public.productos (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9-]+$'),
  nombre          text not null check (char_length(nombre) between 2 and 120),
  marca           text not null default '' check (char_length(marca) <= 40),
  categoria_id    smallint not null references public.categorias (id),
  genero          text not null default 'Unisex' check (genero in ('Hombre', 'Mujer', 'Unisex', 'Niños')),
  descripcion     text not null default '' check (char_length(descripcion) <= 2000),
  precio          numeric(10,2) not null check (precio > 0),
  precio_antes    numeric(10,2) check (precio_antes is null or precio_antes > precio),
  tipo_talla      public.tipo_talla not null,
  destacado       boolean not null default false,
  visible         boolean not null default true,
  creado_en       timestamptz not null default now(),
  actualizado_en  timestamptz not null default now()
);
create index productos_categoria_idx on public.productos (categoria_id);

-- El costo va en una tabla aparte para que los clientes nunca puedan leerlo.
create table public.producto_costos (
  producto_id  uuid primary key references public.productos (id) on delete cascade,
  costo        numeric(10,2) not null default 0 check (costo >= 0)
);

-- Una fila por talla, con su stock. El stock NUNCA puede ser negativo.
create table public.variantes (
  id           uuid primary key default gen_random_uuid(),
  producto_id  uuid not null references public.productos (id) on delete cascade,
  talla        text not null check (char_length(talla) between 1 and 10),
  stock        integer not null default 0 check (stock >= 0),
  orden        smallint not null default 0,
  unique (producto_id, talla)
);

create table public.fotos (
  id           uuid primary key default gen_random_uuid(),
  producto_id  uuid not null references public.productos (id) on delete cascade,
  ruta         text not null,            -- ruta dentro del bucket "productos" (o /ejemplos/... para las fotos de muestra)
  alt          text not null default '',
  orden        smallint not null default 0
);
create index fotos_producto_idx on public.fotos (producto_id, orden);

-- Ajustes de la tienda: una sola fila.
create table public.ajustes (
  id                  boolean primary key default true check (id),
  costo_envio         numeric(10,2) not null default 6   check (costo_envio >= 0),
  envio_gratis_desde  numeric(10,2) not null default 120 check (envio_gratis_desde >= 0),
  whatsapp            text not null default '' check (whatsapp ~ '^(593[0-9]{9})?$'),
  datos_bancarios     text not null default '' check (char_length(datos_bancarios) <= 1000),
  actualizado_en      timestamptz not null default now()
);
insert into public.ajustes default values;

create table public.pedidos (
  id                uuid primary key default gen_random_uuid(),   -- secreto: sirve de enlace a la página de "gracias"
  numero            integer generated always as identity (start with 1001) unique,
  estado            public.estado_pedido not null default 'nuevo',
  cliente_nombre    text not null check (char_length(cliente_nombre) between 3 and 80),
  telefono          text not null check (telefono ~ '^09[0-9]{8}$'),
  ciudad            text not null check (char_length(ciudad) between 2 and 60),
  direccion         text not null check (char_length(direccion) between 5 and 200),
  referencia        text not null default '' check (char_length(referencia) <= 200),
  notas             text not null default '' check (char_length(notas) <= 500),
  forma_pago        public.forma_pago not null default 'transferencia',
  referencia_pago   text not null default '' check (char_length(referencia_pago) <= 100),
  nota_interna      text not null default '' check (char_length(nota_interna) <= 1000),
  subtotal          numeric(10,2) not null check (subtotal >= 0),
  costo_envio       numeric(10,2) not null check (costo_envio >= 0),
  total             numeric(10,2) not null check (total >= 0),
  costo_total       numeric(10,2) not null check (costo_total >= 0),
  stock_descontado  boolean not null default false,
  ip_hash           text,
  creado_en         timestamptz not null default now(),
  actualizado_en    timestamptz not null default now()
);
create index pedidos_creado_idx   on public.pedidos (creado_en desc);
create index pedidos_telefono_idx on public.pedidos (telefono, creado_en);
create index pedidos_ip_idx       on public.pedidos (ip_hash, creado_en);

-- Copia de cada producto tal como estaba al momento del pedido.
create table public.pedido_items (
  id               uuid primary key default gen_random_uuid(),
  pedido_id        uuid not null references public.pedidos (id) on delete cascade,
  variante_id      uuid references public.variantes (id) on delete set null,
  producto_id      uuid references public.productos (id) on delete set null,
  producto_nombre  text not null,
  talla            text not null,
  cantidad         integer not null check (cantidad between 1 and 10),
  precio_unitario  numeric(10,2) not null,
  costo_unitario   numeric(10,2) not null,
  subtotal         numeric(10,2) not null
);
create index pedido_items_pedido_idx on public.pedido_items (pedido_id);

create table public.administradores (
  user_id  uuid primary key references auth.users (id) on delete cascade
);

-- ---------- Fecha de actualización automática ------------------------
create function public.tocar_actualizado() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.actualizado_en := now();
  return new;
end $$;

create trigger productos_actualizado before update on public.productos for each row execute function public.tocar_actualizado();
create trigger pedidos_actualizado   before update on public.pedidos   for each row execute function public.tocar_actualizado();
create trigger ajustes_actualizado   before update on public.ajustes   for each row execute function public.tocar_actualizado();

-- ---------- ¿Quién es administrador? ---------------------------------
create function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.administradores where user_id = auth.uid());
$$;

-- =====================================================================
--  SEGURIDAD: Row Level Security en TODAS las tablas
-- =====================================================================
alter table public.categorias      enable row level security;
alter table public.productos       enable row level security;
alter table public.producto_costos enable row level security;
alter table public.variantes       enable row level security;
alter table public.fotos           enable row level security;
alter table public.ajustes         enable row level security;
alter table public.pedidos         enable row level security;
alter table public.pedido_items    enable row level security;
alter table public.administradores enable row level security;

-- Catálogo: cualquiera ve lo visible; el administrador ve y edita todo.
create policy "ver categorias"  on public.categorias for select using (true);
create policy "admin categorias" on public.categorias for all using (public.es_admin()) with check (public.es_admin());

create policy "ver productos visibles" on public.productos for select using (visible or public.es_admin());
create policy "admin productos" on public.productos for all using (public.es_admin()) with check (public.es_admin());

create policy "ver tallas de productos visibles" on public.variantes for select
  using (public.es_admin() or exists (select 1 from public.productos p where p.id = producto_id and p.visible));
create policy "admin variantes" on public.variantes for all using (public.es_admin()) with check (public.es_admin());

create policy "ver fotos de productos visibles" on public.fotos for select
  using (public.es_admin() or exists (select 1 from public.productos p where p.id = producto_id and p.visible));
create policy "admin fotos" on public.fotos for all using (public.es_admin()) with check (public.es_admin());

create policy "ver ajustes" on public.ajustes for select using (true);
create policy "admin ajustes" on public.ajustes for update using (public.es_admin()) with check (public.es_admin());

-- Solo el administrador. Los clientes NO tienen ninguna política aquí,
-- así que no pueden leer ni escribir costos, pedidos ni datos de otros.
create policy "admin costos" on public.producto_costos for all using (public.es_admin()) with check (public.es_admin());
create policy "admin lee pedidos" on public.pedidos for select using (public.es_admin());
create policy "admin edita pedidos" on public.pedidos for update using (public.es_admin()) with check (public.es_admin());
create policy "admin lee items" on public.pedido_items for select using (public.es_admin());
create policy "admin se ve a si mismo" on public.administradores for select using (user_id = auth.uid());

-- Permisos de columnas: en un pedido el admin solo puede editar estas
-- columnas a mano. El estado y el stock pasan SIEMPRE por la función
-- cambiar_estado_pedido, para que el stock nunca se descuadre.
revoke insert, update, delete on public.pedidos      from anon, authenticated;
revoke insert, update, delete on public.pedido_items from anon, authenticated;
revoke insert, update, delete on public.administradores from anon, authenticated;
grant update (referencia_pago, nota_interna) on public.pedidos to authenticated;

-- Los datos bancarios solo los lee el administrador (vía admin_ajustes):
-- el público solo puede leer estas columnas de "ajustes".
revoke select on public.ajustes from anon, authenticated;
grant select (id, costo_envio, envio_gratis_desde, whatsapp, actualizado_en) on public.ajustes to anon, authenticated;

-- Los visitantes anónimos solo leen.
revoke insert, update, delete on public.categorias, public.productos, public.producto_costos,
  public.variantes, public.fotos, public.ajustes from anon;

-- =====================================================================
--  PEDIDOS: se crean y cambian de estado SOLO con estas funciones
-- =====================================================================

-- Crea un pedido. Los precios, el envío y los totales se calculan AQUÍ,
-- con los datos de la base, nunca con lo que mande el navegador.
-- p_items: [{"variante_id": "...", "cantidad": 1}, ...]
create function public.crear_pedido(
  p_nombre text, p_telefono text, p_ciudad text, p_direccion text,
  p_referencia text, p_notas text, p_items jsonb, p_ip_hash text
) returns table (pedido_id uuid, numero integer, total numeric)
language plpgsql security definer set search_path = '' as $$
#variable_conflict use_column
declare
  v_ajustes   public.ajustes;
  v_pedido    public.pedidos;
  v_subtotal  numeric(10,2) := 0;
  v_costo     numeric(10,2) := 0;
  v_envio     numeric(10,2);
  r           record;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido está vacío' using errcode = 'P0001';
  end if;
  if jsonb_array_length(p_items) > 20 then
    raise exception 'Demasiados productos en un solo pedido' using errcode = 'P0001';
  end if;

  -- Protección contra pedidos basura
  if (select count(*) from public.pedidos
       where telefono = p_telefono and creado_en > now() - interval '1 hour') >= 3 then
    raise exception 'Ya recibimos varios pedidos de este teléfono. Escríbenos por WhatsApp.' using errcode = 'P0001';
  end if;
  if p_ip_hash is not null and (select count(*) from public.pedidos
       where ip_hash = p_ip_hash and creado_en > now() - interval '1 hour') >= 5 then
    raise exception 'Demasiados pedidos seguidos. Intenta más tarde.' using errcode = 'P0001';
  end if;

  -- Agrupa la misma talla repetida y comprueba disponibilidad
  create temp table _items on commit drop as
    select (e->>'variante_id')::uuid as variante_id, sum((e->>'cantidad')::int)::int as cantidad
    from jsonb_array_elements(p_items) e
    group by 1;

  if exists (select 1 from _items where cantidad is null or cantidad < 1 or cantidad > 10) then
    raise exception 'Cantidad no válida' using errcode = 'P0001';
  end if;

  for r in
    select i.variante_id, i.cantidad, v.talla, v.stock, p.id as producto_id, p.nombre, p.precio, p.visible,
           coalesce(c.costo, 0) as costo
    from _items i
    left join public.variantes v on v.id = i.variante_id
    left join public.productos p on p.id = v.producto_id
    left join public.producto_costos c on c.producto_id = p.id
  loop
    if r.producto_id is null or not r.visible then
      raise exception 'Uno de los productos ya no está disponible' using errcode = 'P0001';
    end if;
    if r.stock < r.cantidad then
      raise exception 'No hay stock suficiente de % talla %', r.nombre, r.talla using errcode = 'P0001';
    end if;
    v_subtotal := v_subtotal + r.precio * r.cantidad;
    v_costo    := v_costo    + r.costo  * r.cantidad;
  end loop;

  select * into v_ajustes from public.ajustes limit 1;
  v_envio := case when v_subtotal > v_ajustes.envio_gratis_desde then 0 else v_ajustes.costo_envio end;

  insert into public.pedidos (cliente_nombre, telefono, ciudad, direccion, referencia, notas,
                              subtotal, costo_envio, total, costo_total, ip_hash)
  values (trim(p_nombre), p_telefono, trim(p_ciudad), trim(p_direccion), coalesce(trim(p_referencia), ''),
          coalesce(trim(p_notas), ''), v_subtotal, v_envio, v_subtotal + v_envio, v_costo, p_ip_hash)
  returning * into v_pedido;

  insert into public.pedido_items (pedido_id, variante_id, producto_id, producto_nombre, talla, cantidad,
                                   precio_unitario, costo_unitario, subtotal)
  select v_pedido.id, i.variante_id, p.id, p.nombre, v.talla, i.cantidad,
         p.precio, coalesce(c.costo, 0), p.precio * i.cantidad
  from _items i
  join public.variantes v on v.id = i.variante_id
  join public.productos p on p.id = v.producto_id
  left join public.producto_costos c on c.producto_id = p.id;

  return query select v_pedido.id, v_pedido.numero, v_pedido.total;
end $$;

-- Resumen público de UN pedido, solo si se conoce su id secreto
-- (lo usa la página de "gracias"). No devuelve costos.
create function public.resumen_pedido(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'numero', p.numero, 'estado', p.estado, 'cliente_nombre', p.cliente_nombre,
    'ciudad', p.ciudad, 'direccion', p.direccion, 'referencia', p.referencia, 'notas', p.notas,
    'subtotal', p.subtotal, 'costo_envio', p.costo_envio, 'total', p.total, 'creado_en', p.creado_en,
    'items', (select coalesce(jsonb_agg(jsonb_build_object(
                'producto_nombre', i.producto_nombre, 'talla', i.talla, 'cantidad', i.cantidad,
                'precio_unitario', i.precio_unitario, 'subtotal', i.subtotal) order by i.producto_nombre), '[]'::jsonb)
              from public.pedido_items i where i.pedido_id = p.id))
  from public.pedidos p where p.id = p_id;
$$;

-- Cambia el estado de un pedido (solo administrador).
--  · Al pasar a confirmado / pagado / entregado se DESCUENTA el stock (una vez).
--  · Si no alcanza el stock de alguna talla, no se cambia nada.
--  · Al cancelar se DEVUELVE el stock si ya se había descontado.
create function public.cambiar_estado_pedido(p_pedido uuid, p_estado public.estado_pedido)
returns public.estado_pedido
language plpgsql security definer set search_path = '' as $$
declare
  v_pedido public.pedidos;
  r        record;
  v_ok     boolean;
begin
  if not public.es_admin() then
    raise exception 'No autorizado' using errcode = '42501';
  end if;

  select * into v_pedido from public.pedidos where id = p_pedido for update;
  if not found then
    raise exception 'Pedido no encontrado' using errcode = 'P0001';
  end if;
  if v_pedido.estado = p_estado then
    return p_estado;
  end if;

  v_ok := case v_pedido.estado
    when 'nuevo'      then p_estado in ('confirmado', 'pagado', 'cancelado')
    when 'confirmado' then p_estado in ('pagado', 'entregado', 'cancelado')
    when 'pagado'     then p_estado in ('entregado', 'cancelado')
    else false
  end;
  if not v_ok then
    raise exception 'No se puede pasar de "%" a "%"', v_pedido.estado, p_estado using errcode = 'P0001';
  end if;

  if p_estado = 'cancelado' then
    if v_pedido.stock_descontado then
      update public.variantes v set stock = v.stock + i.cantidad
      from public.pedido_items i
      where i.pedido_id = p_pedido and v.id = i.variante_id;
    end if;
    update public.pedidos set estado = p_estado, stock_descontado = false where id = p_pedido;
    return p_estado;
  end if;

  if not v_pedido.stock_descontado then
    -- Orden fijo para evitar bloqueos entre dos confirmaciones simultáneas
    for r in
      select i.variante_id, i.producto_nombre, i.talla, sum(i.cantidad)::int as cantidad
      from public.pedido_items i where i.pedido_id = p_pedido
      group by 1, 2, 3 order by 1
    loop
      if r.variante_id is null then
        raise exception 'La talla % de % fue eliminada; no se puede confirmar', r.talla, r.producto_nombre using errcode = 'P0001';
      end if;
      update public.variantes set stock = stock - r.cantidad
      where id = r.variante_id and stock >= r.cantidad;
      if not found then
        raise exception 'Sin stock suficiente: % talla %', r.producto_nombre, r.talla using errcode = 'P0001';
      end if;
    end loop;
  end if;

  update public.pedidos set estado = p_estado, stock_descontado = true where id = p_pedido;
  return p_estado;
end $$;

-- Quién puede ejecutar cada función
revoke execute on function public.crear_pedido(text, text, text, text, text, text, jsonb, text) from public, anon, authenticated;
grant  execute on function public.crear_pedido(text, text, text, text, text, text, jsonb, text) to service_role;
revoke execute on function public.resumen_pedido(uuid) from public;
grant  execute on function public.resumen_pedido(uuid) to anon, authenticated;
revoke execute on function public.cambiar_estado_pedido(uuid, public.estado_pedido) from public, anon;
grant  execute on function public.cambiar_estado_pedido(uuid, public.estado_pedido) to authenticated;

-- =====================================================================
--  GANANCIAS (solo administrador: respeta la seguridad de "pedidos")
-- =====================================================================
create view public.ganancias_mensuales with (security_invoker = true) as
select
  date_trunc('month', creado_en at time zone 'America/Guayaquil')::date as mes,
  count(*)::int                       as pedidos,
  sum(subtotal)                       as ventas,
  sum(costo_total)                    as costo,
  sum(subtotal - costo_total)         as ganancia,
  sum(costo_envio)                    as envios_cobrados
from public.pedidos
where estado in ('pagado', 'entregado')
group by 1
order by 1 desc;

-- =====================================================================
--  FOTOS: bucket público para ver, solo el admin sube o borra
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('productos', 'productos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin sube fotos" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos' and public.es_admin());
create policy "admin cambia fotos" on storage.objects for update to authenticated
  using (bucket_id = 'productos' and public.es_admin());
create policy "admin borra fotos" on storage.objects for delete to authenticated
  using (bucket_id = 'productos' and public.es_admin());
