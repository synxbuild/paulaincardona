/**
 * Link to open a WhatsApp chat with a number saved as prefix + whatever the person typed. Argentine
 * mobiles are 54 9 + area code + number, with no 0 and no 15, and almost nobody types them that way.
 */
export function linkChat(telefono: string): string {
  let numero = telefono.replace(/\D/g, "");
  if (numero.startsWith("54")) {
    let local = numero.slice(2);
    // She typed the country code too, after choosing Argentina.
    if (local.startsWith("54") && local.length > 11) local = local.slice(2);
    local = local.replace(/^9?0*/, "");
    // Area code + number are always 10 digits: with 12, the 15 is in the middle.
    if (local.length === 12) local = local.replace(/^(11|\d{3}|\d{4})15/, "$1");
    numero = `549${local}`;
  }
  return `https://wa.me/${numero}`;
}

/** The same chat, straight in WhatsApp Web: on a computer wa.me first stops on two pages of its own. */
export function enWhatsAppWeb(link: string): string {
  const numero = /^https:\/\/wa\.me\/(\d+)/.exec(link)?.[1];
  return numero ? `https://web.whatsapp.com/send?phone=${numero}` : link;
}
