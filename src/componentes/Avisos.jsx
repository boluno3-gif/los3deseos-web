import { useEffect, useState } from "react";
import { tienda, ofertaVigente, avisoNavidad, fechaBonita } from "../datos.js";

// Franja fina de arriba de la portada: un solo mensaje a la vez, que cambia cada pocos segundos.
// Los mensajes salen de datos.js y aparecen o se quitan solos según la fecha (oferta, Navidad).

const CADA = 4000; // milisegundos que se ve cada mensaje

function mensajes() {
  const { oferta, ciudad, envio, navidad } = tienda;
  return [
    ofertaVigente() && { texto: `${oferta.nombre}: −${oferta.porcentaje} % hasta el ${fechaBonita(oferta.hasta)}`, destacado: true },
    { texto: `Hecho en ${ciudad}${envio.gratis ? ". Envío gratis" : ""}` },
    avisoNavidad() && { texto: `Pide antes del ${fechaBonita(navidad.pedirAntesDe)} y llega antes de Nochebuena` },
  ].filter(Boolean);
}

export default function Avisos() {
  const lista = mensajes();
  const [actual, setActual] = useState(0);

  useEffect(() => {
    if (lista.length < 2) return;
    const reloj = setInterval(() => setActual((i) => (i + 1) % lista.length), CADA);
    return () => clearInterval(reloj);
  }, [lista.length]);

  return (
    <div className="avisos">
      {lista.map(({ texto, destacado }, i) => (
        <p key={texto} className={`${i === actual ? "visible" : ""}${destacado ? " destacado" : ""}`} aria-hidden={i !== actual}>
          {texto}
        </p>
      ))}
    </div>
  );
}
