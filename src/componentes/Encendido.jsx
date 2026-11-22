import { useEffect, useRef, useState } from "react";
import { tamanos } from "../fotos.js";

// Primera foto de la galería de cada ficha, muy de cerca: la lámpara aparece apagada y se va
// encendiendo según se baja la página (y se apaga si se vuelve a subir).
// Usa las fotos de la escena (apagada y encendida desde el mismo sitio) para que la lámpara no se mueva.

const RECORRIDO = 0.45; // parte de la altura de la foto que hay que bajar para encenderla del todo
const TAMANO = "(max-width: 820px) 170vw, 1020px"; // lo que ocupa en pantalla, con el zoom de .de-cerca

// Convierte el avance p (0 a 1) en un valor de 0 a 1 entre los puntos a y b
const tramo = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

// Avance del encendido, de 0 (apagada) a 1 (encendida). La foto está arriba de la ficha,
// así que se enciende del todo al bajar una parte de su altura, mientras todavía se ve casi entera.
function useAvance(ref) {
  const [p, setP] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    let fotograma;
    const medir = () => setP(Math.min(1, Math.max(0, window.scrollY / (ref.current.offsetHeight * RECORRIDO))));
    const alMover = () => { cancelAnimationFrame(fotograma); fotograma = requestAnimationFrame(medir); };
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      cancelAnimationFrame(fotograma);
    };
  }, [ref]);

  return p;
}

export default function Encendido({ lampara }) {
  const ref = useRef(null);
  const p = useAvance(ref);
  const { encendida, apagada } = lampara.fotos.escena ?? lampara.fotos;
  const luz = tramo(p, 0, 0.8);
  const destello = tramo(p, 0.5, 0.75) * (1 - tramo(p, 0.8, 1)) * 0.9 + luz * 0.25;

  return (
    <div ref={ref} className="encendido">
      <img className="de-cerca" src={apagada} srcSet={tamanos(apagada)} sizes={TAMANO} alt={`Lámpara ${lampara.nombre} apagada`} draggable="false" />
      <img className="de-cerca" src={encendida} srcSet={tamanos(encendida)} sizes={TAMANO} alt={`Lámpara ${lampara.nombre} encendida`} draggable="false" style={{ opacity: luz }} />
      <div className="destello" style={{ opacity: destello }} />
      <span className="encendido-aviso" aria-hidden="true" style={{ opacity: 1 - tramo(p, 0, 0.15) }}>Baja para encenderla ↓</span>
    </div>
  );
}
