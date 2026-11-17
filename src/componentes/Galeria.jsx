import { useState } from "react";

// Galería de la ficha: foto grande y miniaturas de todas las fotos de la lámpara.
// Las fotos apaisadas (más anchas que altas) se ven enteras, sin recortar.
function Foto({ src, className = "" }) {
  const [apaisada, setApaisada] = useState(false);
  return (
    <img
      className={`vista ${apaisada ? "vista-apaisada" : ""} ${className}`}
      src={src}
      alt=""
      onLoad={(e) => setApaisada(e.currentTarget.naturalWidth > e.currentTarget.naturalHeight)}
    />
  );
}

export default function Galeria({ lampara }) {
  const fotos = lampara.fotos.galeria ?? [lampara.fotos.encendida];
  const [elegida, setElegida] = useState(0);

  return (
    <div className="galeria">
      <div className="galeria-principal">
        <Foto key={fotos[elegida]} src={fotos[elegida]} />
      </div>
      {fotos.length > 1 && (
        <div className="miniaturas">
          {fotos.map((src, i) => (
            <button key={src} type="button" aria-label={`Foto ${i + 1} de ${fotos.length}`} aria-pressed={i === elegida} onClick={() => setElegida(i)}>
              <img className="vista" src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
      <p className="leyenda">Foto {elegida + 1} de {fotos.length}</p>
    </div>
  );
}
