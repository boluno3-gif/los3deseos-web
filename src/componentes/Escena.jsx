import { useEffect, useRef, useState } from "react";
import { enlaceEtsy } from "../datos.js";
import Precio from "./Precio.jsx";
import { tamanos } from "../fotos.js";

// Ancho de la foto en pantalla (igual que .escena-foto en estilos.css)
const TAMANO_ESCENA = "(max-width: 820px) 58vw, 400px";

// Convierte el avance p (0 a 1) en un valor de 0 a 1 entre los puntos a y b
export const tramo = (p, a, b) => Math.min(1, Math.max(0, (p - a) / (b - a)));

// Cuánto se ha bajado dentro de la escena: 0 al entrar, 1 al salir
export function useProgreso(ref) {
  const [p, setP] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setP(1);
      return;
    }
    let pendiente = false;
    function medir() {
      pendiente = false;
      const caja = ref.current.getBoundingClientRect();
      const recorrido = caja.height - window.innerHeight;
      setP(recorrido > 0 ? Math.min(1, Math.max(0, -caja.top / recorrido)) : 0);
    }
    function alMover() {
      if (!pendiente) {
        pendiente = true;
        requestAnimationFrame(medir);
      }
    }
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
    };
  }, [ref]);

  return p;
}

export default function Escena({ lampara }) {
  const ref = useRef(null);
  const p = useProgreso(ref);
  const luz = tramo(p, 0.3, 0.75);
  // Fotos recolocadas para que la lámpara no se mueva al encenderse
  const { encendida, apagada } = lampara.fotos.escena ?? lampara.fotos;

  const opacidad = {
    texto1: 1 - tramo(p, 0.22, 0.3),
    texto2: tramo(p, 0.32, 0.4) * (1 - tramo(p, 0.62, 0.68)),
    texto3: tramo(p, 0.72, 0.8),
    destello: tramo(p, 0.62, 0.72) * (1 - tramo(p, 0.78, 0.92)) * 0.9 + luz * 0.25,
  };

  return (
    <section ref={ref} className="escena" aria-label={`La lámpara ${lampara.nombre} se enciende al bajar`}>
      <div className="escena-fija">
        <div className="escena-fondo" style={{ opacity: luz }} />
        <div className="ancho escena-contenido">
          <div className="escena-textos">
            <div style={{ opacity: opacidad.texto1 }}>
              <p className="antetitulo">Lámpara {lampara.nombre}</p>
              <h2>Apagada es una escultura</h2>
              <p>{lampara.escena.apagada}</p>
            </div>
            <div style={{ opacity: opacidad.texto2 }}>
              <h2>Encendida es otra cosa</h2>
              <p>{lampara.escena.encendida}</p>
            </div>
            <div style={{ opacity: opacidad.texto3 }}>
              <h2>{lampara.nombre}</h2>
              <Precio precio={lampara.precio} etiqueta="corta" />
              <a className="boton" href={enlaceEtsy(lampara)} target="_blank" rel="noopener" tabIndex={opacidad.texto3 > 0.5 ? 0 : -1}>
                Comprar
              </a>
            </div>
          </div>
          <div className="escena-foto">
            <img className={apagada ? "" : "efecto-apagada"} src={apagada ?? encendida} srcSet={tamanos(apagada ?? encendida)} sizes={TAMANO_ESCENA} alt={`Lámpara ${lampara.nombre} apagada`} />
            <img src={encendida} srcSet={tamanos(encendida)} sizes={TAMANO_ESCENA} alt="" style={{ opacity: luz }} />
            <div className="destello" style={{ opacity: opacidad.destello }} />
          </div>
        </div>
        <div className="ancho escena-barra" aria-hidden="true">
          <span>{p < 0.02 ? "Desliza para encenderla" : `Lámpara ${lampara.nombre}`}</span>
          <div className="pista"><span style={{ width: `${Math.round(p * 100)}%` }} /></div>
        </div>
      </div>
    </section>
  );
}
