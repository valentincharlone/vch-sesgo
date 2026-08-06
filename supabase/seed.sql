-- Initial active sources for Sesgo (Argentina).
-- Run after schema.sql.

insert into sources (name, listing_url, is_active) values
  ('Clarín', 'https://www.clarin.com', true),
  ('La Nación', 'https://www.lanacion.com.ar', true),
  ('Página/12', 'https://www.pagina12.com.ar', true),
  ('Infobae', 'https://www.infobae.com', true),
  ('Ámbito Financiero', 'https://www.ambito.com', true),
  ('Perfil', 'https://www.perfil.com', true)
on conflict (listing_url) do nothing;
