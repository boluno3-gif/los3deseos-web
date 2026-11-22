import { useEffect, useRef } from "react";
import { tienda, lamparas, preguntas, enlaceEtsy, entregaEstimada, avisoNavidad, fechaBonita } from "../datos.js";
import { Enlace } from "../ruta.jsx";
import { seoFicha } from "../seo.js";
import Logo from "../componentes/Logo.jsx";
import Galeria from "../componentes/Galeria.jsx";
import Precio from "../componentes/Precio.jsx";
import TarjetaLampara from "../componentes/TarjetaLampara.jsx";
import PieDePagina from "../componentes/PieDePagina.jsx";
import Icono from "../componentes/Icono.jsx";
import BarraCompra from "../componentes/BarraCompra.jsx";

export default function Ficha({ lampara }) {
  const { comunes, fabricacion, envio, devolucion } = tienda;
  const otras = lamparas.filter((l) => l.id !== lampara.id);
  const boton = useRef(null); // el botón de comprar principal (lo vigila la barra del móvil)
  const entrega = entregaEstimada();
  // Lo que más convence, pegado al botón de comprar
  const ventajas = [
    ["envio", `${envio.gratis ? "Envío gratis. " : ""}Recíbela entre el ${entrega.desde} y el ${entrega.hasta}`],
    avisoNavidad() && ["regalo", `Pide antes del ${fechaBonita(tienda.navidad.pedirAntesDe)} y llega antes de Nochebuena`],
    ["devolucion", `${devolucion.dias} días de devolución`],
    ["lugar", `Hecha a mano en ${tienda.ciudad}`],
    ["candado", "Pago seguro en Etsy"],
  ].filter(Boolean);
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
          <Enlace a="/" className="volver">← Volver</Enlace>
          <Enlace a="/" className="marca"><Logo alto={22} />{tienda.nombre}</Enlace>
        </div>
      </header>

      <main>
        <section className="ficha" aria-label="Detalles de la lámpara">
          <div className="ancho ficha-rejilla">
            <Galeria key={lampara.id} lampara={lampara} />
            <div className="datos">
              <h1>Lámpara {lampara.nombre}</h1>
              <Precio precio={lampara.precio} etiqueta="larga" />
              <p>{lampara.descripcion}</p>
              <a ref={boton} className="boton" href={enlaceEtsy(lampara)} target="_blank" rel="noopener">Comprar en Etsy</a>
              <ul className="ventajas">
                {ventajas.map(([icono, texto]) => <li key={icono}><Icono nombre={icono} />{texto}</li>)}
              </ul>
              <dl>
                {datos.map(([nombre, valor]) => (
                  <div key={nombre}><dt>{nombre}</dt><dd>{valor}</dd></div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section className="preguntas-fondo" aria-label="Preguntas frecuentes">
          <div className="ancho seccion">
            <h2>Preguntas frecuentes</h2>
            {/* Cada pregunta se abre y se cierra al tocarla */}
            <div className="preguntas">
              {preguntas.map(({ pregunta, respuesta }) => (
                <details key={pregunta}>
                  <summary>{pregunta}</summary>
                  <p>{respuesta}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="ancho seccion" aria-label="Otras lámparas">
          <h2>Otras lámparas</h2>
          <div className="rejilla carrusel">
            {otras.map((l) => <TarjetaLampara key={l.id} lampara={l} anchoFoto="(max-width: 820px) 100vw, 560px" />)}
          </div>
        </section>
      </main>

      <PieDePagina />
      <BarraCompra key={lampara.id} lampara={lampara} boton={boton} />
    </div>
  );
}
