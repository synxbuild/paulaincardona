import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Webinar gratuito · Paula Incardona",
  description: "Registrate gratis al webinar de Paula Incardona.",
};

// Landing de registro al webinar.
// Componentes de esta landing: src/components/registro-webinar/
// Imágenes y videos de esta landing: public/registro-webinar/
export default function RegistroWebinarPage() {
  return (
    <main className="min-h-screen">
      {/* 1. Hero: promesa, fecha y hora, botón de registro */}
      {/* 2. Qué vas a aprender */}
      {/* 3. Para quién es */}
      {/* 4. Quién es Paula */}
      {/* 5. Formulario de registro */}
      {/* 6. Preguntas frecuentes */}
      {/* 7. Llamada final */}
      <section className="flex min-h-screen items-center justify-center p-8 text-center">
        <p className="text-lg">Registro al webinar · en construcción</p>
      </section>
    </main>
  );
}
