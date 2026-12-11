-- =====================================================================
--  VOLTA · Productos de ejemplo
--  Ejecútalo DESPUÉS de 01_esquema.sql (SQL Editor → pega → Run).
--  Podrás borrarlos u ocultarlos luego desde el panel de administrador.
-- =====================================================================

insert into public.categorias (nombre, slug, orden) values
  ('Zapatillas', 'zapatillas', 1),
  ('Ropa',       'ropa',       2),
  ('Accesorios', 'accesorios', 3);

insert into public.productos (slug, nombre, marca, categoria_id, genero, descripcion, precio, precio_antes, tipo_talla, destacado)
select v.slug, v.nombre, v.marca, c.id, v.genero, v.descripcion, v.precio, v.antes, v.tipo::public.tipo_talla, v.destacado
from (values
  ('nike-air-max-90-negro', 'Nike Air Max 90', 'Nike', 'zapatillas', 'Hombre',
   'Clásico con cámara de aire visible en el talón. Capellada de cuero y malla, suela de caucho tipo waffle. Original, nuevo con caja.',
   89.00, 130.00, 'calzado', true),
  ('nike-court-vision-low-blanco', 'Nike Court Vision Low', 'Nike', 'zapatillas', 'Unisex',
   'Inspiradas en el básquet de los 80. Cuero sintético blanco, fáciles de combinar. Originales, nuevas con caja.',
   59.00, 85.00, 'calzado', true),
  ('adidas-runfalcon-5-azul', 'Adidas Runfalcon 5', 'Adidas', 'zapatillas', 'Hombre',
   'Para correr o para el día a día. Malla transpirable y amortiguación ligera. Originales, nuevas con caja.',
   49.00, 70.00, 'calzado', false),
  ('puma-carina-street-rosa', 'Puma Carina Street', 'Puma', 'zapatillas', 'Mujer',
   'Plataforma moderna con suela gruesa y plantilla acolchada. Originales, nuevas con caja.',
   55.00, null, 'calzado', false),
  ('new-balance-574-gris', 'New Balance 574', 'New Balance', 'zapatillas', 'Unisex',
   'El ícono de New Balance en gamuza y malla gris. Comodidad para todo el día. Originales, nuevas con caja.',
   85.00, 110.00, 'calzado', true),
  ('nike-revolution-7-rojo', 'Nike Revolution 7', 'Nike', 'zapatillas', 'Mujer',
   'Running de uso diario, suave y ligera. Originales, nuevas con caja.',
   54.00, 75.00, 'calzado', false),
  ('camiseta-nike-dri-fit-azul', 'Camiseta Nike Dri-FIT', 'Nike', 'ropa', 'Hombre',
   'Tela que aleja el sudor y seca rápido. Ideal para entrenar. Original, nueva con etiqueta.',
   19.00, 30.00, 'ropa', false),
  ('hoodie-nike-club-fleece-gris', 'Hoodie Nike Club Fleece', 'Nike', 'ropa', 'Unisex',
   'Buzo con capucha de felpa suave por dentro y bolsillo canguro. Original, nuevo con etiqueta.',
   39.00, 65.00, 'ropa', true),
  ('short-adidas-essentials-negro', 'Short Adidas Essentials', 'Adidas', 'ropa', 'Hombre',
   'Short de tela ligera con bolsillos laterales y cintura elástica. Original, nuevo con etiqueta.',
   22.00, null, 'ropa', false),
  ('leggings-puma-morado', 'Leggings Puma Train', 'Puma', 'ropa', 'Mujer',
   'Tiro alto, tela elástica y opaca. Para gimnasio o yoga. Original, nuevo con etiqueta.',
   25.00, 38.00, 'ropa', false),
  ('mochila-nike-brasilia-negra', 'Mochila Nike Brasilia', 'Nike', 'accesorios', 'Unisex',
   'Mochila de 24 litros con compartimento acolchado y bolsillos laterales. Original, nueva con etiqueta.',
   25.00, 40.00, 'unica', false),
  ('gorra-adidas-verde', 'Gorra Adidas Baseball', 'Adidas', 'accesorios', 'Unisex',
   'Gorra de algodón con correa ajustable. Original, nueva con etiqueta.',
   15.00, null, 'unica', false),
  ('medias-nike-everyday-pack-3', 'Medias Nike Everyday (3 pares)', 'Nike', 'accesorios', 'Unisex',
   'Pack de 3 pares de medias acolchadas. Talla 39–42. Originales, nuevas en empaque.',
   12.00, null, 'unica', false)
) as v(slug, nombre, marca, cat, genero, descripcion, precio, antes, tipo, destacado)
join public.categorias c on c.slug = v.cat;

-- Costo de compra (solo lo ves tú en el panel)
insert into public.producto_costos (producto_id, costo)
select p.id, v.costo from (values
  ('nike-air-max-90-negro', 58), ('nike-court-vision-low-blanco', 36), ('adidas-runfalcon-5-azul', 30),
  ('puma-carina-street-rosa', 33), ('new-balance-574-gris', 55), ('nike-revolution-7-rojo', 32),
  ('camiseta-nike-dri-fit-azul', 10), ('hoodie-nike-club-fleece-gris', 24), ('short-adidas-essentials-negro', 12),
  ('leggings-puma-morado', 14), ('mochila-nike-brasilia-negra', 14), ('gorra-adidas-verde', 7),
  ('medias-nike-everyday-pack-3', 6)
) as v(slug, costo) join public.productos p on p.slug = v.slug;

-- Tallas y stock
insert into public.variantes (producto_id, talla, stock, orden)
select p.id, t.talla, t.stock, t.orden
from public.productos p
cross join lateral (
  select * from (values
    -- calzado: talla EU
    ('calzado', '38', 1, 1), ('calzado', '39', 2, 2), ('calzado', '40', 3, 3), ('calzado', '41', 2, 4),
    ('calzado', '42', 1, 5), ('calzado', '43', 0, 6),
    ('ropa', 'S', 2, 1), ('ropa', 'M', 3, 2), ('ropa', 'L', 2, 3), ('ropa', 'XL', 0, 4),
    ('unica', 'Única', 4, 1)
  ) as x(tipo, talla, stock, orden)
  where x.tipo = p.tipo_talla::text
) t;

-- Variedad: algunas tallas agotadas para probar los filtros
update public.variantes v set stock = 0
from public.productos p
where p.id = v.producto_id
  and ((p.slug = 'puma-carina-street-rosa' and v.talla in ('41', '42'))
    or (p.slug = 'new-balance-574-gris' and v.talla = '38'));

-- Fotos de ejemplo (dibujos guardados en /public/ejemplos)
insert into public.fotos (producto_id, ruta, alt, orden)
select p.id, '/ejemplos/' || v.archivo || '-' || n || '.svg', p.nombre, n
from (values
  ('nike-air-max-90-negro', 'air-max-90'), ('nike-court-vision-low-blanco', 'court-vision'),
  ('adidas-runfalcon-5-azul', 'runfalcon'), ('puma-carina-street-rosa', 'carina'),
  ('new-balance-574-gris', 'nb-574'), ('nike-revolution-7-rojo', 'revolution'),
  ('camiseta-nike-dri-fit-azul', 'dri-fit'), ('hoodie-nike-club-fleece-gris', 'club-fleece'),
  ('short-adidas-essentials-negro', 'short'), ('leggings-puma-morado', 'leggings'),
  ('mochila-nike-brasilia-negra', 'brasilia'), ('gorra-adidas-verde', 'gorra'),
  ('medias-nike-everyday-pack-3', 'medias')
) as v(slug, archivo)
join public.productos p on p.slug = v.slug
cross join generate_series(1, 2) as n;
