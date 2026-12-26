-- Database of the team panel (/equipo). Paste the whole file in the Supabase SQL Editor and run it. It is safe to
-- run again at any time: it only adds what is missing and never deletes data.
-- Only the web server reads and writes here, with the secret key: RLS is on with no policies and the public
-- roles have no access, so nobody can reach it from a browser.

-- ---------- Leads: one row per application of /aplicar ----------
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
  respuestas jsonb not null, -- [{ "id": "dolor", "pregunta": "…", "respuesta": "…" }]
  roadmap_url text,
  estado text not null default 'nueva',
  actualizada timestamptz
);

alter table public.aplicaciones
  add column if not exists asignada text, -- the closer: ids of CLOSERS in src/components/equipo/contenido.ts
  add column if not exists origen jsonb, -- where the person came from: see Origen in src/lib/panel.ts
  add column if not exists proximo timestamptz, -- next contact: the call, or when to write again
  add column if not exists motivo text, -- why it did not go ahead
  add column if not exists venta numeric(10, 2), -- USD sold
  add column if not exists precio numeric(10, 2); -- agreed sale price in USD. Null: list price of her ticket. Payments never touch it

-- Same values as ESTADOS in src/components/equipo/contenido.ts.
alter table public.aplicaciones drop constraint if exists aplicaciones_estado_check;
alter table public.aplicaciones add constraint aplicaciones_estado_check
  check (estado in ('nueva', 'contactada', 'agendada', 'ausente', 'pago', 'compro', 'descartada'));

create index if not exists aplicaciones_fecha_idx on public.aplicaciones (fecha desc);
create index if not exists aplicaciones_codigo_idx on public.aplicaciones (codigo);
create index if not exists aplicaciones_email_idx on public.aplicaciones (email);

-- ---------- History: everything the person does on the web and everything the team does with her ----------
create table if not exists public.movimientos (
  id bigint generated always as identity primary key,
  aplicacion uuid not null references public.aplicaciones (id) on delete cascade,
  fecha timestamptz not null default now(),
  tipo text not null,
  detalle text not null default '',
  quien text -- who did it, from the team. Null: the person herself, on the web
);

create index if not exists movimientos_aplicacion_idx on public.movimientos (aplicacion);
-- What the person does counts once per detail: reloading a page never fills the history.
create unique index if not exists movimientos_unicos_idx on public.movimientos (aplicacion, tipo, detalle) where quien is null;

-- ---------- Sales reported by Whop ----------
create table if not exists public.compras (
  pago text primary key,
  fecha timestamptz not null default now(),
  email text not null,
  nivel text not null, -- the ticket, or a reservation: see nivelDeReserva in src/components/equipo/contenido.ts
  monto numeric(10, 2), -- in USD
  aplicacion uuid references public.aplicaciones (id) on delete set null -- null: she bought without applying, or with another email
);

-- Payments loaded by hand from /equipo/ingresos (transfers, cash…): their «pago» is «manual-<uuid>», made by the form.
alter table public.compras
  add column if not exists pesos numeric(14, 2), -- what was paid, when it was in pesos (then «monto» is the USD equivalent)
  add column if not exists comprobante text, -- the receipt in the private Blob: comprobantes/<uuid>.<pdf|jpg|png|webp>
  add column if not exists cargada_por text, -- who loaded it: ids of CLOSERS in src/components/equipo/contenido.ts
  add column if not exists anulada timestamptz, -- voided by mistake: it stays here, out of every total
  add column if not exists nombre text, -- name and last name, as the closer typed them (Tiendup needs them)
  add column if not exists telefono text, -- her WhatsApp, as leerTelefono in src/components/equipo/ingreso.ts writes it
  add column if not exists medio text, -- how she paid: ids of MEDIOS in src/components/equipo/ingreso.ts
  add column if not exists mail_en timestamptz, -- when the purchase mail went out (MailerLite)
  add column if not exists acceso_en timestamptz, -- when she got the access (Tiendup)
  add column if not exists cortada timestamptz; -- when the 3-month access of the USD 247 ticket was cut in Tiendup

create index if not exists compras_aplicacion_idx on public.compras (aplicacion);

-- ---------- Form funnel: how far each visit got. Anonymous: no name, no answers ----------
create table if not exists public.recorridos (
  sesion uuid primary key,
  fecha timestamptz not null default now(),
  paso smallint not null -- 0: saw /aplicar. Then one per screen of the form. The last one: sent it
);

alter table public.recorridos
  add column if not exists link text not null default ''; -- the tagged link that opened the form: see src/lib/enlace.ts

-- A visit never goes back: a late notice of an earlier step does not erase that the form was sent.
create or replace function public.recorrido_avanza() returns trigger language plpgsql set search_path = '' as $$
begin
  new.paso := greatest(old.paso, new.paso);
  return new;
end
$$;
revoke all on function public.recorrido_avanza() from public, anon, authenticated;

create or replace trigger recorrido_avanza before update on public.recorridos
  for each row execute function public.recorrido_avanza();

create or replace view public.embudo with (security_invoker = true) as
  select paso, count(*)::int as personas, link from public.recorridos group by paso, link;

-- ---------- Access ----------
alter table public.aplicaciones enable row level security;
alter table public.movimientos enable row level security;
alter table public.compras enable row level security;
alter table public.recorridos enable row level security;

revoke all on public.aplicaciones, public.movimientos, public.compras, public.recorridos, public.embudo from anon, authenticated;
-- New tables are not exposed to the Data API by default. No delete: the panel never needs it.
grant select, insert, update on public.aplicaciones, public.compras, public.recorridos to service_role;
grant select, insert on public.movimientos to service_role;
grant select on public.embudo to service_role;
