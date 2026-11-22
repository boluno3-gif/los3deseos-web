import { tienda, euros, conDescuento, ofertaVigente } from "../datos.js";

// etiqueta: sin etiqueta, "corta" (−20 %) o "larga" (−20 % Black Friday)
export default function Precio({ precio, etiqueta }) {
  const { porcentaje, nombre } = tienda.oferta;

  if (!ofertaVigente()) {
    return <p className="precio"><b>{euros(precio)}</b></p>;
  }

  return (
    <p className="precio">
      <b>{euros(conDescuento(precio))}</b>
      <s>{euros(precio)}</s>
      {etiqueta && <span>−{porcentaje} %{etiqueta === "larga" && ` ${nombre}`}</span>}
    </p>
  );
}
