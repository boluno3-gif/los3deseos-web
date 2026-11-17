import { useState } from "react";

// Si falta una foto real, se imita con la foto encendida (filtro o zoom)
function vistasDe({ encendida, apagada, detalle, ambiente }) {
  return [
    { nombre: "Encendida", src: encendida },
    { nombre: "Apagada", src: apagada ?? encendida, efecto: !apagada && "efecto-apagada" },
    { nombre: "Detalle", src: detalle ?? encendida, efecto: !detalle && "efecto-detalle" },
    { nombre: "En ambiente", src: ambiente },
  ];
}

function Vista({ vista }) {
  if (!vista.src) return <span className="vista vista-pendiente">Foto {vista.nombre.toLowerCase()}</span>;
  return <img className={`vista ${vista.efecto || ""}`} src={vista.src} alt="" />;
}

export default function Galeria({ lampara }) {
  const vistas = vistasDe(lampara.fotos);
  const [elegida, setElegida] = useState(0);

  return (
    <div className="galeria">
      <div className="galeria-principal">
        <Vista vista={vistas[elegida]} />
      </div>
      <div className="miniaturas">
        {vistas.map((vista, i) => (
          <button key={vista.nombre} type="button" aria-label={vista.nombre} aria-pressed={i === elegida} onClick={() => setElegida(i)}>
            <Vista vista={vista} />
          </button>
        ))}
      </div>
      <p className="leyenda">{vistas[elegida].nombre}</p>
    </div>
  );
}
