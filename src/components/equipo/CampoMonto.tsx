"use client";

import type { ComponentProps } from "react";
import { escribirMonto } from "./ingreso";

type Props = Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "inputMode"> & { valor: string; onCambio: (valor: string) => void };

/** An amount of money: the thousands get their point while it is typed, and the cursor stays where it was. */
export function CampoMonto({ valor, onCambio, ...resto }: Props) {
  return (
    <input
      {...resto}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      value={valor}
      onChange={({ target: campo }) => {
        const nuevo = escribirMonto(campo.value, valor);
        // The points come and go, so the place is counted in digits from the end.
        let faltan = campo.value.slice(campo.selectionStart ?? campo.value.length).replace(/[^\d,]/g, "").length;
        let lugar = nuevo.length;
        while (faltan > 0 && lugar > 0) if (nuevo[--lugar] !== ".") faltan--;
        // Before the point and not after it: erasing there has to take a digit.
        if (nuevo[lugar - 1] === ".") lugar--;
        campo.value = nuevo;
        campo.setSelectionRange(lugar, lugar);
        onCambio(nuevo);
      }}
    />
  );
}
