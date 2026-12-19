-- Applications of /aplicar, for the team panel (/equipo). Run it once in the Supabase SQL Editor.
-- Only the web server reads and writes this table, with the secret key: RLS is on with no policies and
-- the public roles have no access, so nobody can reach it from a browser.

create table if not exists public.aplicaciones (
  id uuid primary key, -- made by the web: a retry never saves the same application twice
  fecha timestamptz not null default now(),
  codigo text not null, -- the short code the person sends in her WhatsApp message
  nombre text not null,
  email text not null,
  telefono text not null,
  pais text,
  trato text,
  -- No check on these: if the form changes, the application still has to be saved.
  camino text not null,
  temperatura text not null,
  puntos smallint not null,
  maximo smallint not null,
  perfil text not null,
  inversion text not null,
  compradora boolean not null default false,
  respuestas jsonb not null, -- [{ "pregunta": "…", "respuesta": "…" }]
  roadmap_url text,
  utm jsonb,
  -- Written by the team from the panel. Same values as ESTADOS in src/components/equipo/contenido.ts.
  estado text not null default 'nueva' check (estado in ('nueva', 'contactada', 'agendada', 'compro', 'descartada')),
  nota text not null default '',
  actualizada timestamptz
);

create index if not exists aplicaciones_fecha_idx on public.aplicaciones (fecha desc);

alter table public.aplicaciones enable row level security;
revoke all on public.aplicaciones from anon, authenticated;
-- New tables are not exposed to the Data API by default. No delete: the panel never needs it.
grant select, insert, update on public.aplicaciones to service_role;
