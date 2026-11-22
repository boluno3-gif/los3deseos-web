import { useRef, useState } from "react";
import { tamanos, version } from "../fotos.js";
import Encendido from "./Encendido.jsx";

// Galería de la ficha: foto grande y miniaturas de todas las fotos de la lámpara.
// La primera es la animación de la lámpara encendiéndose (Encendido.jsx) vista muy de cerca;
// después van todas sus fotos, empezando por la de portada entera.
// La foto grande se desliza con el dedo (o arrastrando con el ratón) a izquierda y derecha.
// Las fotos apaisadas o cuadradas se ven enteras, sin recortar.

function Foto({ src, alt }) {
  const [apaisada, setApaisada] = useState(false);
  return (
    <img
      className={`vista ${apaisada ? "vista-apaisada" : ""}`}
      src={src}
      srcSet={tamanos(src)}
      sizes="(max-width: 820px) 100vw, 600px"
      alt={alt}
      draggable="false"
      onLoad={(e) => setApaisada(e.currentTarget.naturalWidth >= e.currentTarget.naturalHeight)}
    />
  );
}

export default function Galeria({ lampara }) {
  const fotos = lampara.fotos.galeria ?? [lampara.fotos.encendida];
  const total = fotos.length + 1; // la animación de cerca y luego las fotos
  const [elegida, setElegida] = useState(0);
  const [arrastre, setArrastre] = useState(null); // píxeles que se ha movido el dedo
  const caja = useRef(null);
  const gesto = useRef(null);

  const ir = (i) => setElegida(Math.min(total - 1, Math.max(0, i)));

  function alPulsar(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    gesto.current = { x: e.clientX, y: e.clientY, id: e.pointerId, horizontal: null };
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
    }
    // En la primera y la última foto ofrece resistencia, como un tope
    const enTope = (dx > 0 && elegida === 0) || (dx < 0 && elegida === total - 1);
    setArrastre(enTope ? dx / 3 : dx);
  }

  function alSoltar(e) {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    gesto.current = null;
    if (!g.horizontal || arrastre === null) return;
    const umbral = Math.min(60, caja.current.offsetWidth * 0.15);
    if (arrastre < -umbral) ir(elegida + 1);
    else if (arrastre > umbral) ir(elegida - 1);
    setArrastre(null);
  }

  return (
    <div className="galeria">
      <div
        ref={caja}
        className={`galeria-principal${arrastre !== null ? " arrastrando" : ""}`}
        onPointerDown={alPulsar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") ir(elegida + 1);
          if (e.key === "ArrowLeft") ir(elegida - 1);
        }}
        tabIndex={0}
        aria-roledescription="galería"
        aria-label={`Fotos de la lámpara ${lampara.nombre}. Desliza o usa las flechas del teclado`}
      >
        <div className="galeria-pista" style={{ transform: `translateX(calc(${-elegida * 100}% + ${arrastre ?? 0}px))` }}>
          <div className="galeria-foto"><Encendido lampara={lampara} /></div>
          {fotos.map((src, i) => (
            <div key={src} className="galeria-foto">
              <Foto src={src} alt={`Lámpara ${lampara.nombre} impresa en 3D, foto ${i + 2} de ${total}`} />
            </div>
          ))}
        </div>
      </div>
      <div className="miniaturas">
        {[fotos[0], ...fotos].map((src, i) => (
          <button key={i} type="button" aria-label={`Foto ${i + 1} de ${total}`} aria-pressed={i === elegida} onClick={() => setElegida(i)}>
            <img className={`vista${i === 0 ? " de-cerca" : ""}`} src={version(src, 300)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
      <p className="leyenda">Foto {elegida + 1} de {total}</p>
    </div>
  );
}
