import { useEffect } from "react";
import { tienda, lamparas, enlaceEtsy } from "../datos.js";
import { Enlace } from "../ruta.jsx";
import { seoFicha } from "../seo.js";
import Logo from "../componentes/Logo.jsx";
import Escena from "../componentes/Escena.jsx";
import Galeria from "../componentes/Galeria.jsx";
import Precio from "../componentes/Precio.jsx";
import TarjetaLampara from "../componentes/TarjetaLampara.jsx";
import PieDePagina from "../componentes/PieDePagina.jsx";

export default function Ficha({ lampara }) {
  const { comunes, fabricacion, envio, devolucion } = tienda;
  const otras = lamparas.filter((l) => l.id !== lampara.id);
  const datos = [
    ["Medidas", lampara.medidas],
    ["Material", comunes.material],
    ["Luz", comunes.luz],
    ["Cable y enchufe", comunes.cable],
    ["Fabricación", `Por encargo en ${tienda.ciudad}, entre ${fabricacion.min} y ${fabricacion.max} días laborables`],
    ["Envío", `${envio.gratis ? "Gratis en España" : "En España"}, entre ${envio.min} y ${envio.max} días laborables`],
    ["Devoluciones", `${devolucion.dias} días${devolucion.pagaCliente ? " (el envío de vuelta lo paga el cliente)" : ""}`],
  ];

  useEffect(() => {
    document.title = seoFicha(lampara).titulo;
  }, [lampara]);

  return (
    <div className="tema-oscuro">
      <header className="cabecera-ficha">
        <div className="ancho cabecera">
          <Enlace a="/" className="marca"><Logo alto={22} />{tienda.nombre}</Enlace>
          <Enlace a="/" className="volver">← Todas las lámparas</Enlace>
        </div>
      </header>

      <main>
        <Escena key={lampara.id} lampara={lampara} />

        <section className="ficha" aria-label="Detalles de la lámpara">
          <div className="ancho ficha-rejilla">
            <Galeria key={lampara.id} lampara={lampara} />
            <div className="datos">
              <h1>Lámpara {lampara.nombre}</h1>
              <Precio precio={lampara.precio} etiqueta="larga" />
              <p>{lampara.descripcion}</p>
              <a className="boton" href={enlaceEtsy(lampara)} target="_blank" rel="noopener">Comprar</a>
              <dl>
                {datos.map(([nombre, valor]) => (
                  <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>
                ))}
              </dl>
              <p className="nota">Por ahora la compra se hace en Etsy. Pronto, también aquí.</p>
            </div>
          </div>
        </section>

        <section className="ancho seccion" aria-label="Otras lámparas">
          <h2>Otras lámparas</h2>
          <div className="rejilla carrusel">
            {otras.map((l) => <TarjetaLampara key={l.id} lampara={l} anchoFoto="(max-width: 820px) 70vw, 400px" />)}
          </div>
        </section>
      </main>

      <PieDePagina />
    </div>
  );
}
