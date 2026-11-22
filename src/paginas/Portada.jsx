import { useEffect } from "react";
import { tienda, lamparas } from "../datos.js";
import { seoPortada } from "../seo.js";
import Logo from "../componentes/Logo.jsx";
import TarjetaLampara from "../componentes/TarjetaLampara.jsx";
import PieDePagina from "../componentes/PieDePagina.jsx";
import Revista from "../componentes/Revista.jsx";
import FotosPortada from "../componentes/FotosPortada.jsx";

const pasos = [
  { titulo: "Eliges", texto: "El modelo, el color y el tono de la luz." },
  { titulo: "Se imprime para ti", texto: "Capa a capa en PLA, durante varias horas." },
  { titulo: "La montamos y te llega", texto: "Revisada y bien embalada." },
];

export default function Portada() {
  const { oferta, videoPortada, mostrarEncargos, resenas } = tienda;

  useEffect(() => {
    document.title = seoPortada().titulo;
  }, []);

  return (
    <div className="tema-claro">
      {oferta.activa && (
        <p className="aviso-oferta">
          {oferta.nombre} {oferta.porcentaje}% de descuento
        </p>
      )}
      <p className="aviso-envio">Hecho en {tienda.ciudad}. Envío gratis.</p>

      <header className="ancho cabecera cabecera-centrada">
        <a href="/" className="marca"><Logo />{tienda.nombre}</a>
        {mostrarEncargos && (
          <nav aria-label="Principal" className="menu">
            <a href="#encargos">Encargos</a>
          </nav>
        )}
      </header>

      <main>
        <section>
          <div className="hero">
            {videoPortada && <video className="hero-video" src={videoPortada} autoPlay muted loop playsInline aria-hidden="true" />}
            <div className="hero-velo" aria-hidden="true" />
            <div className="hero-texto">
              <p className="antetitulo">
                <span>Lámparas de diseño impresas en 3D</span>
                {tienda.envio.gratis && <span>Envío gratis en España</span>}
              </p>
              <h1>Apagada es una escultura, encendida es otra cosa</h1>
              <p>Cada lámpara se fabrica capa a capa cuando la pides, con luz LED regulable en tres tonos: cálida, neutra o fría.</p>
              <div className="botones">
                <a className="boton boton-claro" href="#catalogo">Elige tu lámpara</a>
                <a className="boton boton-borde" href={tienda.etsy} target="_blank" rel="noopener">Tienda en Etsy</a>
              </div>
            </div>
            <FotosPortada />
          </div>
        </section>

        <Revista />

        <section id="catalogo" className="ancho seccion">
          <div className="seccion-titulo">
            <h2>Las lámparas</h2>
            <p>Por ahora la compra se hace en Etsy. Pronto, también aquí.</p>
          </div>
          <div className="rejilla catalogo">
            {lamparas.map((l) => <TarjetaLampara key={l.id} lampara={l} conBoton />)}
          </div>
        </section>

        <div className="banda" aria-hidden="true">
          <div className="banda-pista">
            {Array.from({ length: 12 }, (_, i) => <span key={i}><Logo />{tienda.nombre}</span>)}
          </div>
        </div>

        <section id="taller" className="taller">
          <div className="ancho seccion">
            <p className="antetitulo">Hecho por encargo en {tienda.ciudad}</p>
            <h2>Ninguna se fabrica hasta que la pides</h2>
            <ol className="pasos">
              {pasos.map((paso, i) => (
                <li key={paso.titulo}>
                  <span>{i + 1}</span>
                  <div><strong>{paso.titulo}</strong><p>{paso.texto}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {resenas.length > 0 && (
          <section className="ancho seccion">
            <div className="seccion-titulo">
              <h2>Lo que dicen en Etsy</h2>
              <a href={`${tienda.etsy}#reviews`} target="_blank" rel="noopener">Ver todas las opiniones</a>
            </div>
            <div className="rejilla">
              {resenas.map((r) => (
                <figure key={r.texto} className="resena">
                  <blockquote>“{r.texto}”</blockquote>
                  <figcaption>{r.nombre} · {r.lampara}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {mostrarEncargos && (
          <section id="encargos" className="ancho seccion">
            <div className="encargos">
              <div>
                <h2>¿Buscas algo a medida?</h2>
                <p>Otro color, otro tamaño o una pieza que no está en el catálogo. Cuéntamelo.</p>
              </div>
              <a className="boton boton-claro" href={`mailto:${tienda.correo}`}>Pedir un encargo</a>
            </div>
          </section>
        )}
      </main>

      <PieDePagina />
    </div>
  );
}
