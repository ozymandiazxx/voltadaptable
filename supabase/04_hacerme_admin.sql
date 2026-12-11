-- =====================================================================
--  VOLTA · Darte permiso de administrador
--  1. Supabase → Authentication → Users → "Add user" → "Create new user":
--     escribe tu correo y una contraseña segura y marca "Auto Confirm User".
--  2. Cambia el correo de abajo por el tuyo, pega esto en SQL Editor y pulsa Run.
--     Debe decir "Success. 1 row" (si dice 0 rows, el correo no coincide).
-- =====================================================================

insert into public.administradores (user_id)
select id from auth.users where email = 'TU-CORREO@ejemplo.com'
on conflict do nothing;
