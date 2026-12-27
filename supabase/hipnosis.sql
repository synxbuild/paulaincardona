-- Database of the personalized hypnosis (/hipnosis and /equipo/hipnosis). Paste the whole file in the Supabase SQL
-- Editor, in the same project as aplicaciones.sql, and run it. It is safe to run again at any time: it only adds
-- what is missing and never deletes data.
-- Only the web server reads and writes here, with the secret key: RLS is on with no policies and the public
-- roles have no access, so nobody can reach it from a browser.

create table if not exists public.hipnosis (
  clave text primary key, -- the key in her link: the id of her lead, or «email:<mail>»
  lead_id uuid references public.aplicaciones (id) on delete set null,
  email text not null, -- lower case
  nombre text not null,
  ticket text, -- «777» or «1997», when added by hand
  respuestas jsonb, -- the answers of the form, health ones included: see RespuestasHipnosis in src/components/equipo/hipnosis.ts
  respondida_en timestamptz,
  revisar boolean not null default false, -- she marked something about her health
  revisada_en timestamptz,
  guion text,
  guion_en timestamptz,
  aprobado_en timestamptz,
  audio_ruta text, -- private Blob: hipnosis/<folder>/<file>.mp3
  audio_en timestamptz,
  enviada_en timestamptz, -- from here on she can hear it
  enviada_por text check (enviada_por in ('mail', 'manual')),
  escuchada_en timestamptz,
  descargada_en timestamptz,
  agregada_a_mano boolean not null default false,
  creada_en timestamptz not null default now()
);

-- Her link can be turned off from the panel (also for a table made before this column).
alter table public.hipnosis add column if not exists bloqueada boolean not null default false;

-- One hypnosis per student.
create unique index if not exists hipnosis_email_idx on public.hipnosis (email);
create index if not exists hipnosis_lead_idx on public.hipnosis (lead_id);

alter table public.hipnosis enable row level security;
revoke all on public.hipnosis from anon, authenticated;
-- New tables are not exposed to the Data API by default. No delete: the panel never needs it.
grant select, insert, update on public.hipnosis to service_role;

-- So the Data API sees the new table right away.
notify pgrst, 'reload schema';
