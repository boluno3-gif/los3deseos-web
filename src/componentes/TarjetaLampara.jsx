import { enlaceEtsy, enlaceFicha } from "../datos.js";
import { Enlace } from "../ruta.jsx";
import Precio from "./Precio.jsx";
import { tamanos } from "../fotos.js";

// Tarjeta del catálogo (portada) y de «Otras lámparas» (fichas).
// anchoFoto: lo que ocupa la foto en pantalla, para que el navegador descargue el tamaño justo.
// Por defecto, el del catálogo (2 columnas en el móvil, 3-4 en el ordenador).
export default function TarjetaLampara({ lampara, conBoton = false, anchoFoto = "(max-width: 820px) 50vw, 300px" }) {
  const ficha = enlaceFicha(lampara);

  return (
    <article className="tarjeta">
      <Enlace a={ficha} className="tarjeta-foto">
        <img
          src={lampara.fotos.encendida}
          srcSet={tamanos(lampara.fotos.encendida)}
          sizes={anchoFoto}
          alt={`Ver la lámpara ${lampara.nombre}`}
          loading="lazy"
        />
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
