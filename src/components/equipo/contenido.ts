// Textos y opciones del panel interno del equipo (/equipo).

import type { Camino, Temperatura } from "@/components/aplicar/preguntas";

/** En qué quedó cada persona. Los ids son los del control «estado» de supabase/aplicaciones.sql. */
export const ESTADOS = {
  nueva: "Nueva",
  contactada: "Contactada",
  agendada: "Agendó llamada",
  compro: "Compró",
  descartada: "No avanza",
} as const;

export type Estado = keyof typeof ESTADOS;

export function esEstado(valor: unknown): valor is Estado {
  return typeof valor === "string" && Object.hasOwn(ESTADOS, valor);
}

export const LARGO_NOTA_EQUIPO = 2000;

export const CAMINOS: Record<Camino, string> = {
  whatsapp: "WhatsApp",
  llamada: "Llamada",
  "alto-ticket": "Alto ticket",
};

export const TEMPERATURAS: Record<Temperatura, string> = { caliente: "Caliente", tibia: "Tibia", fria: "Fría" };

export const ENTRADA = {
  titulo: "Panel del equipo",
  texto: "Las aplicaciones de la web, con sus respuestas.",
  campo: "Clave",
  boton: "Entrar",
  entrando: "Entrando…",
  error: "La clave no es correcta.",
  sinConfigurar: "El panel todavía no está configurado: falta cargar la clave.",
};

export const PANEL = {
  titulo: "Aplicaciones",
  actualizar: "Actualizar",
  salir: "Salir",
  todas: "Todas",
  todosLosEstados: "Todos los estados",
  buscar: "Buscar por nombre, mail, teléfono o código",
  vacio: "Todavía no hay aplicaciones.",
  sinResultados: "Ninguna aplicación coincide con esa búsqueda.",
  sinConexion: "No se pudieron leer las aplicaciones. Probá de nuevo en unos segundos.",
  tope: "Se muestran las 1.000 más nuevas. Las anteriores están en Supabase.",
  compradora: "Ya pagó cursos, terapia o mentorías",
  whatsapp: "Abrir WhatsApp",
  roadmap: "Ver su roadmap",
  mail: "Mandar mail",
  respuestas: "Lo que respondió",
  datos: "Datos",
  seguimiento: "Seguimiento",
  estado: "Estado",
  nota: "Nota del equipo",
  ejemploNota: "Por ejemplo: le mandé el Loom, me contesta el lunes.",
  guardar: "Guardar nota",
  guardando: "Guardando…",
  guardado: "Guardado",
  errorGuardar: "No se pudo guardar. Probá de nuevo.",
};
