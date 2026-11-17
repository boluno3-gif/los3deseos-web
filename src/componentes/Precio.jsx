import { tienda, euros, conDescuento } from "../datos.js";

// etiqueta: sin etiqueta, "corta" (−15 %) o "larga" (−15 % Pre Black Friday)
export default function Precio({ precio, etiqueta }) {
  const { activa, porcentaje, nombre } = tienda.oferta;

  if (!activa) {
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
