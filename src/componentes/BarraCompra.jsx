import { useEffect, useState } from "react";
import { enlaceEtsy } from "../datos.js";
import Precio from "./Precio.jsx";

// Barra fija abajo, solo en el móvil (estilos.css), con el precio y el botón de comprar.
// Se ve mientras el botón principal de la ficha (boton) está fuera de la pantalla,
// así siempre hay un botón de comprar a mano, pero nunca dos a la vez.
export default function BarraCompra({ lampara, boton }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const vigia = new IntersectionObserver(([entrada]) => setVisible(!entrada.isIntersecting));
    vigia.observe(boton.current);
    return () => vigia.disconnect();
  }, [boton]);

  return (
    <div className={`barra-compra${visible ? " visible" : ""}`} inert={!visible}>
      <div>
        <strong>{lampara.nombre}</strong>
        <Precio precio={lampara.precio} />
      </div>
      <a className="boton" href={enlaceEtsy(lampara)} target="_blank" rel="noopener">Comprar en Etsy</a>
    </div>
  );
}
