-- =====================================================================
--  VOLTA · Funciones del panel de administrador
--  Ejecútalo DESPUÉS de 01_esquema.sql (SQL Editor → pega → Run).
--  Todas comprueban que quien llama sea administrador.
-- =====================================================================

create function public.exigir_admin() returns void
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_admin() then
    raise exception 'No autorizado' using errcode = '42501';
  end if;
end $$;

-- ---------- Resumen del inicio del panel ------------------------------
create function public.admin_resumen() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_mes timestamptz := date_trunc('month', now() at time zone 'America/Guayaquil') at time zone 'America/Guayaquil';
begin
  perform public.exigir_admin();
  return jsonb_build_object(
    'por_estado', (select coalesce(jsonb_object_agg(estado, n), '{}') from (select estado, count(*) n from public.pedidos group by estado) x),
    'mes', (select jsonb_build_object(
              'pedidos', count(*),
              'ventas', coalesce(sum(subtotal), 0),
              'ganancia', coalesce(sum(subtotal - costo_total), 0))
            from public.pedidos where estado in ('pagado', 'entregado') and creado_en >= v_mes),
    'agotados', (select count(*) from public.productos p where p.visible
                  and not exists (select 1 from public.variantes v where v.producto_id = p.id and v.stock > 0)),
    'stock_bajo', (select coalesce(jsonb_agg(jsonb_build_object('producto_id', p.id, 'nombre', p.nombre, 'talla', v.talla, 'stock', v.stock) order by p.nombre), '[]')
                   from public.variantes v join public.productos p on p.id = v.producto_id
                   where p.visible and v.stock = 1),
    'ultimos', (select coalesce(jsonb_agg(x order by x.numero desc), '[]') from (
                  select id, numero, estado, cliente_nombre, total, creado_en
                  from public.pedidos order by numero desc limit 6) x)
  );
end $$;

-- ---------- Productos -------------------------------------------------
create function public.admin_productos() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', p.id, 'slug', p.slug, 'nombre', p.nombre, 'marca', p.marca, 'categoria', c.nombre,
      'precio', p.precio, 'precio_antes', p.precio_antes, 'costo', coalesce(k.costo, 0),
      'visible', p.visible, 'destacado', p.destacado,
      'stock', (select coalesce(sum(v.stock), 0) from public.variantes v where v.producto_id = p.id),
      'tallas', (select coalesce(jsonb_agg(jsonb_build_object('talla', v.talla, 'stock', v.stock) order by v.orden), '[]')
                 from public.variantes v where v.producto_id = p.id),
      'foto', (select f.ruta from public.fotos f where f.producto_id = p.id order by f.orden limit 1)
    ) order by p.creado_en desc), '[]')
    from public.productos p
    join public.categorias c on c.id = p.categoria_id
    left join public.producto_costos k on k.producto_id = p.id
  );
end $$;

create function public.admin_producto(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (
    select jsonb_build_object(
      'id', p.id, 'slug', p.slug, 'nombre', p.nombre, 'marca', p.marca, 'categoria_id', p.categoria_id,
      'genero', p.genero, 'descripcion', p.descripcion, 'precio', p.precio, 'precio_antes', p.precio_antes,
      'costo', coalesce(k.costo, 0), 'tipo_talla', p.tipo_talla, 'destacado', p.destacado, 'visible', p.visible,
      'variantes', (select coalesce(jsonb_agg(jsonb_build_object('talla', v.talla, 'stock', v.stock) order by v.orden), '[]')
                    from public.variantes v where v.producto_id = p.id),
      'fotos', (select coalesce(jsonb_agg(f.ruta order by f.orden), '[]') from public.fotos f where f.producto_id = p.id))
    from public.productos p
    left join public.producto_costos k on k.producto_id = p.id
    where p.id = p_id
  );
end $$;

-- Crea o actualiza un producto con su costo, tallas/stock y fotos, todo junto.
-- p: { id?, slug, nombre, marca, categoria_id, genero, descripcion, precio, precio_antes?, costo,
--      tipo_talla, destacado, visible, variantes: [{talla, stock}], fotos: [ruta, ...] }
create function public.admin_guardar_producto(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_id       uuid := nullif(p->>'id', '')::uuid;
  v_base     text := p->>'slug';
  v_slug     text := p->>'slug';
  v_n        int := 1;
  v_borradas text[];
begin
  perform public.exigir_admin();
  if jsonb_array_length(coalesce(p->'variantes', '[]')) = 0 then
    raise exception 'Agrega al menos una talla' using errcode = 'P0001';
  end if;

  -- Dirección única para la página del producto
  while exists (select 1 from public.productos where slug = v_slug and id is distinct from v_id) loop
    v_n := v_n + 1;
    v_slug := v_base || '-' || v_n;
  end loop;

  if v_id is null then
    insert into public.productos (slug, nombre, marca, categoria_id, genero, descripcion, precio, precio_antes, tipo_talla, destacado, visible)
    values (v_slug, p->>'nombre', coalesce(p->>'marca', ''), (p->>'categoria_id')::smallint, p->>'genero', coalesce(p->>'descripcion', ''),
            (p->>'precio')::numeric, nullif(p->>'precio_antes', '')::numeric, (p->>'tipo_talla')::public.tipo_talla,
            coalesce((p->>'destacado')::boolean, false), coalesce((p->>'visible')::boolean, true))
    returning id into v_id;
  else
    update public.productos set
      slug = v_slug, nombre = p->>'nombre', marca = coalesce(p->>'marca', ''), categoria_id = (p->>'categoria_id')::smallint,
      genero = p->>'genero', descripcion = coalesce(p->>'descripcion', ''), precio = (p->>'precio')::numeric,
      precio_antes = nullif(p->>'precio_antes', '')::numeric, tipo_talla = (p->>'tipo_talla')::public.tipo_talla,
      destacado = coalesce((p->>'destacado')::boolean, false), visible = coalesce((p->>'visible')::boolean, true)
    where id = v_id;
    if not found then
      raise exception 'Producto no encontrado' using errcode = 'P0001';
    end if;
  end if;

  insert into public.producto_costos (producto_id, costo) values (v_id, coalesce((p->>'costo')::numeric, 0))
  on conflict (producto_id) do update set costo = excluded.costo;

  -- Tallas: se borran las quitadas y se actualizan/crean las demás
  delete from public.variantes
  where producto_id = v_id
    and talla not in (select x->>'talla' from jsonb_array_elements(p->'variantes') x);
  insert into public.variantes (producto_id, talla, stock, orden)
  select v_id, x->>'talla', (x->>'stock')::int, t.ord
  from jsonb_array_elements(p->'variantes') with ordinality as t(x, ord)
  on conflict (producto_id, talla) do update set stock = excluded.stock, orden = excluded.orden;

  -- Fotos: se borran las quitadas (se devuelven para eliminar el archivo) y se ordenan las demás
  select coalesce(array_agg(ruta), '{}') into v_borradas
  from public.fotos
  where producto_id = v_id and ruta not in (select jsonb_array_elements_text(coalesce(p->'fotos', '[]')));
  delete from public.fotos where producto_id = v_id and ruta = any (v_borradas);
  insert into public.fotos (producto_id, ruta, alt, orden)
  select v_id, t.r, p->>'nombre', t.ord
  from jsonb_array_elements_text(coalesce(p->'fotos', '[]')) with ordinality as t(r, ord)
  where not exists (select 1 from public.fotos f where f.producto_id = v_id and f.ruta = t.r);
  update public.fotos f set orden = t.ord, alt = p->>'nombre'
  from jsonb_array_elements_text(coalesce(p->'fotos', '[]')) with ordinality as t(r, ord)
  where f.producto_id = v_id and f.ruta = t.r;

  return jsonb_build_object('id', v_id, 'slug', v_slug, 'fotos_borradas', to_jsonb(v_borradas));
end $$;

create function public.admin_visibilidad(p_id uuid, p_visible boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  update public.productos set visible = p_visible where id = p_id;
end $$;

-- Borra un producto. Los pedidos anteriores conservan el nombre y los precios.
-- Devuelve las fotos para eliminar los archivos.
create function public.admin_borrar_producto(p_id uuid) returns text[]
language plpgsql security definer set search_path = '' as $$
declare v_fotos text[];
begin
  perform public.exigir_admin();
  select coalesce(array_agg(ruta), '{}') into v_fotos from public.fotos where producto_id = p_id;
  delete from public.productos where id = p_id;
  return v_fotos;
end $$;

create function public.admin_crear_categoria(p_nombre text, p_slug text) returns smallint
language plpgsql security definer set search_path = '' as $$
declare v_id smallint;
begin
  perform public.exigir_admin();
  insert into public.categorias (nombre, slug, orden)
  values (p_nombre, p_slug, (select coalesce(max(orden), 0) + 1 from public.categorias))
  on conflict (slug) do update set nombre = excluded.nombre
  returning id into v_id;
  return v_id;
end $$;

-- ---------- Pedidos ---------------------------------------------------
create function public.admin_pedidos(p_estado text default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (
    select coalesce(jsonb_agg(x order by x.numero desc), '[]') from (
      select p.id, p.numero, p.estado, p.cliente_nombre, p.telefono, p.ciudad, p.subtotal, p.costo_envio, p.total,
             p.costo_total, p.subtotal - p.costo_total as ganancia, p.creado_en,
             (select string_agg(i.producto_nombre || ' (' || i.talla || ')' || case when i.cantidad > 1 then ' x' || i.cantidad else '' end, ', ')
              from public.pedido_items i where i.pedido_id = p.id) as productos
      from public.pedidos p
      where p_estado is null or p.estado::text = p_estado
      order by p.numero desc
      limit 300
    ) x
  );
end $$;

create function public.admin_pedido(p_id uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (
    select to_jsonb(p) - 'ip_hash' || jsonb_build_object(
      'ganancia', p.subtotal - p.costo_total,
      'items', (select coalesce(jsonb_agg(jsonb_build_object(
                  'producto_id', i.producto_id, 'producto_nombre', i.producto_nombre, 'talla', i.talla, 'cantidad', i.cantidad,
                  'precio_unitario', i.precio_unitario, 'costo_unitario', i.costo_unitario, 'subtotal', i.subtotal,
                  'stock_actual', v.stock) order by i.producto_nombre), '[]')
                from public.pedido_items i left join public.variantes v on v.id = i.variante_id
                where i.pedido_id = p.id))
    from public.pedidos p where p.id = p_id
  );
end $$;

create function public.admin_nota_pedido(p_id uuid, p_nota text, p_referencia_pago text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  update public.pedidos set nota_interna = coalesce(p_nota, ''), referencia_pago = coalesce(p_referencia_pago, '') where id = p_id;
end $$;

-- ---------- Ganancias ------------------------------------------------
create function public.admin_ganancias() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (select coalesce(jsonb_agg(to_jsonb(g) order by g.mes desc), '[]') from public.ganancias_mensuales g);
end $$;

-- ---------- Ajustes --------------------------------------------------
create function public.admin_ajustes() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  return (select to_jsonb(a) - 'id' from public.ajustes a limit 1);
end $$;

create function public.admin_guardar_ajustes(p jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.exigir_admin();
  update public.ajustes set
    costo_envio = (p->>'costo_envio')::numeric,
    envio_gratis_desde = (p->>'envio_gratis_desde')::numeric,
    whatsapp = coalesce(p->>'whatsapp', ''),
    datos_bancarios = coalesce(p->>'datos_bancarios', '')
  where id;
end $$;

-- ---------- Permisos: solo usuarios con sesión (y la función revisa que sea admin)
do $$
declare f text;
begin
  foreach f in array array[
    'exigir_admin()', 'admin_resumen()', 'admin_productos()', 'admin_producto(uuid)',
    'admin_guardar_producto(jsonb)', 'admin_visibilidad(uuid, boolean)', 'admin_borrar_producto(uuid)',
    'admin_crear_categoria(text, text)', 'admin_pedidos(text)', 'admin_pedido(uuid)',
    'admin_nota_pedido(uuid, text, text)', 'admin_ganancias()', 'admin_ajustes()', 'admin_guardar_ajustes(jsonb)'
  ] loop
    execute format('revoke execute on function public.%s from public, anon', f);
    execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;
