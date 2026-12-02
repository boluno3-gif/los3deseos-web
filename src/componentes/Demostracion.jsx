import { useEffect, useRef, useState } from "react";
import { dibujarLitofania } from "../litofania.js";
import { ejemplos, cargarImagen } from "../ejemplos.js";

// Imagen de la portada: van pasando todas las fotos de ejemplo, una tras otra.
// Cada una sale apagada, se enciende y se funde para dar paso a la siguiente.
const DURACION = 7000; // lo que dura cada foto (igual que la animación "pasar" del CSS)

export default function Demostracion() {
  const apagada = useRef(null);
  const encendida = useRef(null);
  const [indice, setIndice] = useState(0);
  const [dibujada, setDibujada] = useState(-1); // número de la foto que ya está dibujada

  useEffect(() => {
    let vigente = true;
    cargarImagen(ejemplos[indice].src).then((img) => {
      if (!vigente || !apagada.current) return;
      dibujarLitofania(apagada.current, img, "cuadro", false, "horizontal");
      dibujarLitofania(encendida.current, img, "cuadro", true, "horizontal");
      setDibujada(indice);
    });
    // Deja la siguiente descargada para que el cambio no espere
    cargarImagen(ejemplos[(indice + 1) % ejemplos.length].src).catch(() => {});
    return () => { vigente = false; };
  }, [indice]);

  // Cuando la foto está lista, a los 7 segundos pasa a la siguiente
  // (si la persona prefiere menos movimiento, se queda en la primera, encendida)
  useEffect(() => {
    if (dibujada < 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndice((i) => (i + 1) % ejemplos.length), DURACION);
    return () => clearTimeout(t);
  }, [dibujada]);

  return (
    <div className="demo" role="img" aria-label="Litofanías de ejemplo que se encienden una tras otra: apagadas se ven blancas y encendidas aparece la foto">
      <div className="demo-marco">
        {/* "key" crea el recuadro de nuevo con cada foto, y "en-marcha" arranca su animación cuando ya está dibujada */}
        <div key={indice} className={`demo-fotos${dibujada === indice ? " en-marcha" : ""}`} data-foto={ejemplos[indice].id}>
          <canvas ref={apagada} width="520" height="390" />
          <canvas ref={encendida} width="520" height="390" className="demo-encendida" />
        </div>
      </div>
      <span className="demo-peana" aria-hidden="true" />
    </div>
  );
}
