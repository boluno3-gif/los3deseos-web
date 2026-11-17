import { enlaceEtsy, enlaceFicha } from "../datos.js";
import { Enlace } from "../ruta.jsx";
import Precio from "./Precio.jsx";

// Tarjeta del catálogo (portada) y de «Otras lámparas» (fichas)
export default function TarjetaLampara({ lampara, conBoton = false }) {
  const ficha = enlaceFicha(lampara);

  return (
    <article className="tarjeta">
      <Enlace a={ficha} className="tarjeta-foto">
        <img src={lampara.fotos.encendida} alt={`Ver la lámpara ${lampara.nombre}`} loading="lazy" />
        {lampara.distintivo && <span className="distintivo">{lampara.distintivo}</span>}
      </Enlace>
      <div className="tarjeta-titulo">
        <h3><Enlace a={ficha}>{lampara.nombre}</Enlace></h3>
        <Precio precio={lampara.precio} />
      </div>
      {conBoton && (
        <a className="boton boton-oscuro" href={enlaceEtsy(lampara)} target="_blank" rel="noopener">
          Comprar
        </a>
      )}
    </article>
  );
}
