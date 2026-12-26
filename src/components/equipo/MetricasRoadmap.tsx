import { AlertTriangle, CircleHelp, Mail, MailOpen } from "lucide-react";
import { contar, perfilDe, type Conversion } from "./entrega-roadmap";
import type { Lead } from "./lead";
import { PedidosPorDia } from "./PedidosPorDia";
import { PestanasRoadmap } from "./PestanasRoadmap";
import { porDia } from "./por-dia";
import { Seccion, Vacio } from "./piezas";

const AYUDA = {
  abrieron: "Abrirlo prueba que el mail llegó",
  enviados: "MailerLite recibió el envío y todavía no lo abrió",
  sinRegistro: "Pedidos de antes del 23/12, cuando no se anotaba el envío. Mirá «En MailerLite» en la ficha",
  fallaron: "El mail no salió o no se pudo armar el link",
  tocaron: "Tocaron «Quiero aplicar» al final de su roadmap. Se anota desde el 23/12; también cuenta a quien aplicó por ese link",
  whatsapp: "Abrieron WhatsApp desde su roadmap",
  aplicaron: "Aplicaron al programa después de pedir el roadmap, con el mismo mail",
  compraron: "Pagaron el programa (Whop o a mano), con el lead que aplicó o con este mismo pedido",
};

/** Same rounding the list used to show. */
const porcentaje = (n: number, total: number) => (total > 0 ? Math.round((n / total) * 100) : 0);

/** The roadmap requests all together. Every figure comes from contar(). */
export function MetricasRoadmap({ pedidos, conversiones, hoy, completo }: { pedidos: Lead[]; conversiones: Record<string, Conversion>; hoy: string; completo: boolean }) {
  const c = contar(pedidos, conversiones);
  const deCada = (n: number) => `${porcentaje(n, c.pedidos)} % de los pedidos`;
  // Opened proves it arrived, even with no record of the send.
  const mails = c.abrieron + c.enviados;

  const cifras = [
    ["Roadmaps pedidos", c.pedidos, "Cada vez que alguien completó el formulario del regalo"],
    ["Mail enviado (confirmado)", mails, c.sinRegistro > 0 ? `${deCada(mails)}, y ${c.sinRegistro} más sin registro (de antes del 23/12)` : deCada(mails)],
    ["Abiertos", c.abrieron, deCada(c.abrieron)],
    ["Aplicaron", c.aplicaron, deCada(c.aplicaron)],
    ["Compraron", c.compraron, deCada(c.compraron)],
  ] as const;

  const entrega = [
    { nombre: "Lo abrieron", valor: c.abrieron, ayuda: AYUDA.abrieron, Icono: MailOpen, fondo: "bg-[#0aac23]", tinta: "text-[#0aac23]" },
    { nombre: "Enviado, sin abrir", valor: c.enviados, ayuda: AYUDA.enviados, Icono: Mail, fondo: "bg-[#257de0]", tinta: "text-[#257de0]" },
    { nombre: "Sin registro", valor: c.sinRegistro, ayuda: AYUDA.sinRegistro, Icono: CircleHelp, fondo: "bg-slate-400", tinta: "text-slate-500" },
    { nombre: "Fallaron", valor: c.fallaron, ayuda: AYUDA.fallaron, Icono: AlertTriangle, fondo: "bg-[#dc3c3d]", tinta: "text-[#dc3c3d]" },
  ];

  const perfiles = new Map<string, number>();
  for (const lead of pedidos) {
    const perfil = perfilDe(lead) || "Sin perfil";
    perfiles.set(perfil, (perfiles.get(perfil) ?? 0) + 1);
  }

  return (
    <div className="relative min-h-0 min-w-0 flex-1 overflow-y-auto">
      <main className="@container w-full max-w-5xl space-y-4 p-4 pb-16 sm:p-6">
        <h1 className="sr-only">Métricas del roadmap</h1>
        <PestanasRoadmap activa="metricas" />

        {pedidos.length === 0 ? (
          <Vacio titulo="Todavía no hay pedidos" texto="Cuando alguien pida su roadmap de regalo, los números aparecen acá solos." />
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-2 @2xl:grid-cols-5">
              {cifras.map(([nombre, valor, detalle], i) => (
                <div key={nombre} className={`rounded-xl border border-slate-200 bg-white p-4 ${i === 0 ? "col-span-2 @2xl:col-span-1" : ""}`}>
                  <dt className="text-sm text-slate-600">{nombre}</dt>
                  <dd className="mt-1 text-3xl font-semibold leading-none text-slate-900">{valor}</dd>
                  <dd className="mt-2 text-xs text-slate-500">{detalle}</dd>
                </div>
              ))}
            </dl>

            <Seccion titulo="Pedidos por día">
              <Explicacion>Cuántos pedidos de roadmap entraron cada día. Tocá o deslizá sobre el gráfico para ver cada uno.</Explicacion>
              <PedidosPorDia dias={porDia(pedidos.map((l) => l.dia), hoy)} />
            </Seccion>

            <Seccion titulo="Entrega del mail">
              <Explicacion>
                Qué pasó con el mail de cada pedido. Las cuatro partes suman los {c.pedidos} pedidos.
              </Explicacion>
              {/* The list below says the same in words. */}
              <div aria-hidden className="flex h-2 gap-0.5 overflow-hidden rounded-full">
                {entrega.map(({ nombre, valor, fondo }) => valor > 0 && <span key={nombre} title={`${nombre}: ${valor}`} className={`min-w-1 ${fondo}`} style={{ flexGrow: valor, flexBasis: 0 }} />)}
              </div>
              <ul className="mt-3 divide-y divide-slate-100">
                {entrega.map(({ nombre, valor, ayuda, Icono, tinta }) => (
                  <li key={nombre} className="flex items-start gap-2.5 py-2.5">
                    <Icono aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${tinta}`} />
                    <span className="min-w-0 flex-1 text-sm text-slate-900">
                      {nombre}
                      <span className="block text-xs text-slate-500">{ayuda}</span>
                    </span>
                    <Numero valor={valor} total={c.pedidos} />
                  </li>
                ))}
              </ul>
            </Seccion>

            <div className="grid gap-4 @3xl:grid-cols-2">
              <Seccion titulo="Embudo de lectura">
                <Explicacion>Hasta dónde llegó la lectura de cada roadmap. Cada porcentaje es sobre el total de pedidos.</Explicacion>
                <Barras
                  total={c.pedidos}
                  filas={[
                    { nombre: "Pedidos", valor: c.pedidos, color: "bg-[#84b9f3]" },
                    { nombre: "Lo abrieron", valor: c.abrieron, color: "bg-[#519ced]" },
                    { nombre: "Leyeron 50 % o más", valor: c.leyeron, color: "bg-[#257de0]" },
                    { nombre: "Terminaron", valor: c.terminaron, color: "bg-[#1b64be]" },
                    { nombre: "Practican", valor: c.practican, color: "bg-[#0f4a96]", ayuda: "Escribieron en su práctica diaria. Se puede practicar sin terminar de leer, así que pueden ser más que «Terminaron»" },
                  ]}
                />
              </Seccion>

              <Seccion titulo="Después del roadmap">
                <Explicacion>Qué pasó después. No se suman entre sí: cada cifra es una parte de los pedidos.</Explicacion>
                <Barras
                  total={c.pedidos}
                  filas={[
                    { nombre: "Tocaron aplicar", valor: c.tocaron, ayuda: AYUDA.tocaron },
                    { nombre: "WhatsApp", valor: c.whatsapp, ayuda: AYUDA.whatsapp },
                    { nombre: "Aplicaron", valor: c.aplicaron, ayuda: AYUDA.aplicaron },
                    { nombre: "Compraron", valor: c.compraron, ayuda: AYUDA.compraron },
                  ]}
                />
              </Seccion>
            </div>

            <Seccion titulo="Perfil de quienes lo piden">
              <Explicacion>El área a cambiar y el nivel elegidos en cada pedido.</Explicacion>
              <Barras total={c.pedidos} filas={[...perfiles].sort((a, b) => b[1] - a[1]).map(([nombre, valor]) => ({ nombre, valor }))} />
            </Seccion>
          </>
        )}
        {!completo && <p className="text-sm text-slate-600">Cuenta los 1.000 registros más nuevos. Los anteriores están en Supabase.</p>}
      </main>
    </div>
  );
}

function Explicacion({ children }: { children: React.ReactNode }) {
  return <p className="-mt-2 mb-4 max-w-[65ch] text-sm text-slate-600">{children}</p>;
}

function Numero({ valor, total }: { valor: number; total: number }) {
  return (
    <span className="shrink-0 text-right text-sm font-semibold tabular-nums text-slate-900">
      {valor} <span className="inline-block w-12 text-xs font-normal text-slate-500">{porcentaje(valor, total)} %</span>
    </span>
  );
}

/** Horizontal bars on one baseline, each a share of «total». Name and figures are written, so no tooltip. */
function Barras({ filas, total }: { filas: { nombre: string; valor: number; color?: string; ayuda?: string }[]; total: number }) {
  return (
    <ul className="space-y-3">
      {filas.map(({ nombre, valor, color = "bg-[#257de0]", ayuda }) => (
        <li key={nombre}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 text-sm text-slate-900">{nombre}</span>
            <Numero valor={valor} total={total} />
          </div>
          <div aria-hidden className="mt-1 h-3 border-l border-slate-300">
            <span className={`block h-full rounded-r ${color}`} style={{ width: `${total > 0 ? (valor / total) * 100 : 0}%` }} />
          </div>
          {ayuda && <p className="mt-1 text-xs text-slate-500">{ayuda}</p>}
        </li>
      ))}
    </ul>
  );
}
