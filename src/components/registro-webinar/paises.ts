// Países del campo WhatsApp: código ISO, nombre (va al campo «country» de MailerLite) y prefijo.
// Lo usan el formulario (cliente) y la acción del servidor, así los dos leen la misma lista.
// Orden alfabético; Argentina es la opción de partida.

export type Pais = { iso: string; nombre: string; prefijo: string };

export const PAISES: Pais[] = [
  { iso: "AR", nombre: "Argentina", prefijo: "+54" },
  { iso: "BO", nombre: "Bolivia", prefijo: "+591" },
  { iso: "BR", nombre: "Brasil", prefijo: "+55" },
  { iso: "CL", nombre: "Chile", prefijo: "+56" },
  { iso: "CO", nombre: "Colombia", prefijo: "+57" },
  { iso: "CR", nombre: "Costa Rica", prefijo: "+506" },
  { iso: "CU", nombre: "Cuba", prefijo: "+53" },
  { iso: "EC", nombre: "Ecuador", prefijo: "+593" },
  { iso: "SV", nombre: "El Salvador", prefijo: "+503" },
  { iso: "ES", nombre: "España", prefijo: "+34" },
  { iso: "US", nombre: "Estados Unidos", prefijo: "+1" },
  { iso: "GT", nombre: "Guatemala", prefijo: "+502" },
  { iso: "HN", nombre: "Honduras", prefijo: "+504" },
  { iso: "MX", nombre: "México", prefijo: "+52" },
  { iso: "NI", nombre: "Nicaragua", prefijo: "+505" },
  { iso: "PA", nombre: "Panamá", prefijo: "+507" },
  { iso: "PY", nombre: "Paraguay", prefijo: "+595" },
  { iso: "PE", nombre: "Perú", prefijo: "+51" },
  { iso: "PR", nombre: "Puerto Rico", prefijo: "+1" },
  { iso: "DO", nombre: "República Dominicana", prefijo: "+1" },
  { iso: "UY", nombre: "Uruguay", prefijo: "+598" },
  { iso: "VE", nombre: "Venezuela", prefijo: "+58" },
];

export const PAIS_INICIAL = "AR";

/** «Otro»: la persona escribe el número con su código de país. */
export const OTRO = "OTRO";

/** Bandera como emoji (letras regionales del código ISO). */
export function bandera(iso: string) {
  return String.fromCodePoint(...[...iso].map((letra) => 0x1f1e6 + letra.charCodeAt(0) - 65));
}

export function buscarPais(iso: string) {
  return PAISES.find((p) => p.iso === iso);
}
