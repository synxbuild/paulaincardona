import { MailCheck } from "lucide-react";
import { AVISO_MAIL } from "./contenido";

/** Right after applying: the roadmap arrives by mail, and where to look when it does not show up. */
export function AvisoMail({ className = "" }: { className?: string }) {
  return (
    <div className={`flex w-full max-w-[30rem] items-start gap-4 rounded-[14px] border border-tinta bg-papel px-5 py-4 text-left ${className}`}>
      <MailCheck aria-hidden className="mt-0.5 h-6 w-6 shrink-0 text-acento" strokeWidth={1.8} />
      <div>
        <p className="font-semibold leading-snug text-tinta">{AVISO_MAIL.titulo}</p>
        <p className="mt-1 text-[15px] leading-relaxed text-texto">{AVISO_MAIL.texto}</p>
      </div>
    </div>
  );
}
