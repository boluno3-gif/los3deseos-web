import { useEffect, useRef, useState } from "react";
import { dibujarLitofania } from "../litofania.js";
import { ejemplos, cargarImagen } from "../ejemplos.js";

// Una luna que empieza apagada y se va encendiendo al bajar por la página.
// PROVISIONAL: la luna está dibujada con una foto de ejemplo. Cuando haya fotos reales
// de una luna apagada y encendida (hechas desde el mismo sitio), se ponen en FOTOS.
const FOTOS = null; // por ejemplo: { apagada: "/luna/apagada.jpg", encendida: "/luna/encendida.jpg" }

const limitar = (v) => Math.min(1, Math.max(0, v));
// Pasa de 0 a 1 de forma suave entre "desde" y "hasta"
const suave = (desde, hasta, v) => {
  const t = limitar((v - desde) / (hasta - desde));
  return t * t * (3 - 2 * t);
};

export default function LunaScroll() {
  const seccion = useRef(null);
  const apagada = useRef(null);
  const encendida = useRef(null);
  const [avance, setAvance] = useState(0); // 0 = arriba de la sección, 1 = al final

  useEffect(() => {
    if (FOTOS) return;
    cargarImagen(ejemplos[0].src).then((img) => {
      if (!apagada.current) return;
      dibujarLitofania(apagada.current, img, "luna", false);
      dibujarLitofania(encendida.current, img, "luna", true);
    });
  }, []);

  useEffect(() => {
    let pendiente = 0;
    const medir = () => {
      pendiente = 0;
      const r = seccion.current.getBoundingClientRect();
      const recorrido = r.height - window.innerHeight;
      setAvance(limitar(-r.top / recorrido));
    };
    const alMover = () => { if (!pendiente) pendiente = requestAnimationFrame(medir); };
    medir();
    window.addEventListener("scroll", alMover, { passive: true });
    window.addEventListener("resize", alMover);
    return () => {
      window.removeEventListener("scroll", alMover);
      window.removeEventListener("resize", alMover);
      cancelAnimationFrame(pendiente);
    };
  }, []);

  const luz = suave(0.15, 0.75, avance);

  return (
    <section className="luna-scroll" id="luna" ref={seccion} style={{ "--luz": luz }}>
      <div className="luna-fija">
        <div className="ancho luna-contenido">
          <div className="luna-texto">
            <p className="antetitulo antetitulo-claro">Así se enciende</p>
            <h2>Apagada es un relieve. Encendida, <em>tu foto</em></h2>
            <p>Sin luz parece una luna blanca de verdad. Al encenderla, la luz atraviesa la lámina y aparece la foto con todas sus sombras.</p>
            <p className="luna-estado" aria-hidden="true">
              <span style={{ opacity: 1 - luz }}>Apagada</span>
              <i><b style={{ width: `${luz * 100}%` }} /></i>
              <span style={{ opacity: 0.35 + luz * 0.65 }}>Encendida</span>
            </p>
          </div>

          <div className="luna-pieza" role="img" aria-label="Luna litofanía que se enciende al bajar por la página">
            {FOTOS ? (
              <>
                <img src={FOTOS.apagada} alt="" />
                <img src={FOTOS.encendida} alt="" className="luna-encendida" />
              </>
            ) : (
              <>
                <canvas ref={apagada} width="520" height="520" />
                <canvas ref={encendida} width="520" height="520" className="luna-encendida" />
              </>
            )}
            <span className="luna-peana" aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}
