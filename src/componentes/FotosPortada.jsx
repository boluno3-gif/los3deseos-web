import { useRef, useState } from "react";
import { lamparas } from "../datos.js";
import { tamanos } from "../fotos.js";

// Fotos de la portada: se ven tres a la vez y giran en rueda al deslizarlas con el dedo,
// al tocar una foto (la de un lado pasa al centro; la del centro avanza) o con las flechas.
// Salen todas las lámparas de datos.js, así que al añadir una lámpara aparece aquí sola.

// Se repite la lista si hay pocas lámparas, para que siempre haya fotos esperando
// fuera de la vista a ambos lados y el giro no se note.
const fotos = [];
while (fotos.length < 6) fotos.push(...lamparas);
const n = fotos.length;

// Distancia de cada foto a la del centro, entre -n/2 y n/2
const desfase = (i, posicion) => ((((i - posicion) % n) + n * 1.5) % n) - n / 2;

export default function FotosPortada() {
  const caja = useRef(null);
  const gesto = useRef(null);
  const [posicion, setPosicion] = useState(Math.max(0, lamparas.findIndex((l) => l.id === "lamas")));
  const [arrastrando, setArrastrando] = useState(false);

  // Distancia entre foto y foto, la misma que tenían las tres fotos fijas
  const paso = () => Math.min(175, window.innerWidth * 0.29);

  function alPulsar(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gesto.current = { x: e.clientX, y: e.clientY, inicio: posicion, id: e.pointerId, horizontal: null };
  }

  function alMover(e) {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.horizontal === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.horizontal = Math.abs(dx) > Math.abs(dy);
      if (!g.horizontal) { gesto.current = null; return; } // gesto vertical: deja bajar la página
      caja.current.setPointerCapture(e.pointerId);
      setArrastrando(true);
    }
    setPosicion(g.inicio - dx / paso());
  }

  function alSoltar(e) {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    gesto.current = null;
    if (g.horizontal) {
      setPosicion((p) => Math.round(p));
      setArrastrando(false);
    } else if (g.horizontal === null) {
      // Toque sin arrastrar: la foto tocada pasa al centro; si es la del centro, avanza
      const caja_ = caja.current.getBoundingClientRect();
      const desdeCentro = e.clientX - (caja_.left + caja_.width / 2);
      girar(desdeCentro < -paso() / 2 ? -1 : 1);
    }
  }

  function girar(salto) {
    setPosicion((p) => Math.round(p) + salto);
  }

  return (
    <div className="hero-fotos" style={{ "--paso": `${paso()}px` }}>
      <div
        ref={caja}
        className={`hero-fotos-pista${arrastrando ? " arrastrando" : ""}`}
        onPointerDown={alPulsar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        aria-hidden="true"
      >
        {fotos.map((l, i) => {
          const d = desfase(i, posicion);
          const lejos = Math.min(1, Math.abs(d));
          // La de la izquierda va más baja que la de la derecha, como en el diseño original
          const bajada = d < 0 ? Math.min(-d, 1) * 40 : Math.min(d, 1) * 20;
          return (
            <div
              key={i}
              className="hero-foto"
              style={{
                left: `calc(50% + ${d} * var(--paso))`,
                transform: `translate(-50%, calc(-50% + ${bajada}px)) scale(${1 - 0.16 * lejos})`,
                opacity: Math.max(0, Math.min(1, 1.6 - Math.abs(d))),
                zIndex: 10 - Math.round(Math.abs(d)),
              }}
            >
              {/* sizes: 160px de marco por el zoom de .de-cerca */}
              <img className="de-cerca" src={l.fotos.encendida} srcSet={tamanos(l.fotos.encendida)} sizes="272px" alt="" draggable="false" />
            </div>
          );
        })}
      </div>
      <div className="hero-flechas">
        <button type="button" onClick={() => girar(-1)} aria-label="Lámpara anterior">←</button>
        <button type="button" onClick={() => girar(1)} aria-label="Lámpara siguiente">→</button>
      </div>
    </div>
  );
}
