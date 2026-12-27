import { Suspense } from "react";
import { io } from "next/cache";
import { Formulario } from "@/components/hipnosis/Formulario";
import { Aviso, Listo, Preparando, SinLink } from "@/components/hipnosis/Estados";
import { VACIO, pideRevision, type Valores } from "@/components/hipnosis/preguntas";
import { tratoDe } from "@/components/equipo/hipnosis";
import { PREGUNTAS_ROADMAP, type Pregunta } from "@/components/aplicar/preguntas";
import { buscarAlumna, type Alumna } from "@/lib/hipnosis-alumnas";
import { marcaDe, quienEscucha } from "@/lib/hipnosis-sesion";

// Her personal page: the form, then «se está preparando», then the player. Which one, the server decides.
// It only opens with the cookie that /h/<token> leaves. Setup and flow: docs/hipnosis.md
export default function HipnosisPage() {
  return (
    <Suspense fallback={<div aria-hidden className="min-h-dvh" />}>
      <Contenido />
    </Suspense>
  );
}

async function Contenido() {
  const quien = await quienEscucha();
  if (!quien) return <SinLink />;
  // The Blob and Supabase clients read the clock.
  await io();
  const alumna = await buscarAlumna(quien.clave);
  if (!alumna.ok) return <Aviso equipo={quien.equipo} sinTabla={alumna.motivo === "sin-tabla"} />;
  if (!alumna.datos) return <SinLink />;

  const { fila, lead } = alumna.datos;
  if (fila?.bloqueada && !quien.equipo) return <SinLink />;
  const inicial = prellenado(alumna.datos);
  const nombre = inicial.valores.nombre;
  const trato = tratoDe(fila?.respuestas ?? null, nombre || lead?.nombre || "", lead?.trato ?? "");

  if (fila?.audio_ruta && (fila.enviada_en || quien.equipo)) {
    return <Listo nombre={nombre} trato={trato} equipo={quien.equipo} version={fila.audio_en ?? ""} />;
  }
  if (fila?.respondida_en) return <Preparando nombre={nombre} revisar={pideRevision(fila.respuestas?.salud ?? [])} />;
  return (
    <Formulario
      marca={marcaDe(quien.clave)}
      inicial={{ ...inicial.valores, trato }}
      delRoadmap={inicial.delRoadmap}
      recordatorio={inicial.dolor}
      equipo={quien.equipo}
    />
  );
}

/** What we already know of her: name, mail and, if she asked for the roadmap, area, level and wish. */
function prellenado({ email, fila, fichas, lead }: Alumna) {
  // The newest answer of each question, among all her applications.
  const respondido = new Map<string, string>();
  for (const ficha of fichas) {
    for (const r of ficha.respuestas) if (r.id && r.respuesta && !respondido.has(r.id)) respondido.set(r.id, r.respuesta);
  }
  const opcion = (id: string) => {
    const pregunta: Pregunta | undefined = PREGUNTAS_ROADMAP.find((p) => p.id === id);
    return pregunta && pregunta.tipo !== "abierta" ? (pregunta.opciones.find((o) => o.texto === respondido.get(id))?.id ?? "") : "";
  };
  const nombreCompleto = lead?.nombre ?? fila?.nombre ?? "";
  const valores: Valores = {
    ...VACIO,
    email,
    // A mail is not a name: added by hand without one, she writes it.
    nombre: nombreCompleto.includes("@") ? "" : (nombreCompleto.trim().split(/\s+/)[0] ?? ""),
    area: opcion("area"),
    nivel: opcion("nivel"),
    deseo: respondido.get("deseo") ?? "",
  };
  return {
    valores,
    delRoadmap: (["area", "nivel", "deseo"] as const).filter((id) => valores[id]),
    dolor: respondido.get("dolor") ?? "",
  };
}
