import { useEffect, useState } from "react";
import { tienda, modelos, euros, enlaceEtsy } from "./datos.js";
import Logo from "./componentes/Logo.jsx";
import Demostracion from "./componentes/Demostracion.jsx";
import Probador from "./componentes/Probador.jsx";
import Forma from "./componentes/Forma.jsx";

const pasos = [
  { titulo: "Elige el modelo", texto: "Luna, cuadro, cilindro o corazón. Pruébalo con tu foto para ver cómo queda." },
  { titulo: "Pídelo en Etsy", texto: "Haz el pedido en nuestra tienda de Etsy y mándanos tu foto por mensaje." },
  { titulo: "La hacemos en Málaga", texto: `La imprimimos en 3D capa a capa. Se fabrica en ${tienda.plazo}.` },
  { titulo: "Te llega a casa", texto: `Embalada con mimo para que llegue perfecta. ${tienda.envio}.` },
];

const consejos = [
  { titulo: "Nítida y con buena luz", texto: "Mejor la foto original del móvil que una reenviada por WhatsApp, que pierde calidad." },
  { titulo: "Caras grandes", texto: "Cuanto más ocupen las caras en la foto, más detalle tendrán en la litofanía." },
  { titulo: "Sin contraluz", texto: "Las zonas muy oscuras o quemadas salen como manchas. Una luz suave y de frente funciona mejor." },
  { titulo: "En color, sin retoques", texto: "No hace falta pasarla a blanco y negro: la preparamos nosotros." },
];

const preguntas = [
  {
    p: "¿Qué es una litofanía?",
    r: "Es una lámina impresa en 3D con tu foto en relieve: donde la foto es más oscura, la lámina es más gruesa. Apagada parece un relieve blanco y, al poner luz detrás, aparece la foto con sus sombras y detalles.",
  },
  {
    p: "¿Cómo os mando la foto?",
    r: "Después de hacer el pedido en Etsy, mándanos la foto por mensaje en Etsy. Si tienes dudas sobre qué foto elegir, escríbenos antes y te aconsejamos.",
  },
  {
    p: "¿Cuánto tarda?",
    r: `Cada litofanía se fabrica en ${tienda.plazo} desde que tenemos tu foto, y después se envía. ${tienda.envio}.`,
  },
  {
    p: "¿Sirve cualquier foto?",
    r: "Casi cualquiera, pero las mejores son las fotos nítidas, con buena luz y con las caras grandes. Prueba la tuya en el probador para hacerte una idea.",
  },
];

// La barra de arriba es oscura sobre la portada y pasa a crema al bajar
function useBarraSolida() {
  const [solida, setSolida] = useState(false);
  useEffect(() => {
    const alBajar = () => setSolida(window.scrollY > window.innerHeight * 0.75);
    alBajar();
    window.addEventListener("scroll", alBajar, { passive: true });
    return () => window.removeEventListener("scroll", alBajar);
  }, []);
  return solida;
}

const Flecha = () => <span aria-hidden="true">→</span>;

export default function App() {
  const solida = useBarraSolida();

  return (
    <>
      <p className="aviso">Hecho a mano en {tienda.ciudad} · {tienda.envio}</p>

      <header className={`cabecera${solida ? " solida" : ""}`}>
        <div className="cabecera-fila">
          <a href="#inicio" className="marca"><Logo alto={17} />{tienda.nombre}</a>
          <nav aria-label="Principal" className="menu">
            <a href="#probador">Pruébalo</a>
            <a href="#modelos">Modelos</a>
            <a href="#como">Cómo se pide</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <div className="cabecera-acciones">
            <a className="icono" href={tienda.instagram.enlace} target="_blank" rel="noreferrer" aria-label="Instagram">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a className="boton boton-pequeno" href={tienda.etsy} target="_blank" rel="noreferrer">Tienda en Etsy</a>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="inicio">
          <div className="hero-contenido ancho">
            <div className="hero-texto">
              <p className="antetitulo antetitulo-claro">Litofanías personalizadas · {tienda.ciudad}</p>
              <h1>Tu foto, hecha <em>luz</em></h1>
              <p className="hero-sub">
                Apagada parece un relieve blanco. Al encenderla aparece tu foto, con todos sus detalles.
                Hecha a mano, capa a capa, con impresión 3D.
              </p>
              <div className="hero-ctas">
                <a className="boton boton-claro" href="#probador">Pruébalo con tu foto <Flecha /></a>
                <a className="enlace-flecha enlace-claro" href="#modelos">ver los modelos <Flecha /></a>
              </div>
            </div>
            <Demostracion />
          </div>
        </section>

        <section className="panel-oscuro" id="probador">
          <div className="ancho seccion">
            <div className="seccion-titulo">
              <div>
                <p className="antetitulo antetitulo-claro">El probador</p>
                <h2>Mira cómo queda <em>tu foto</em></h2>
              </div>
              <p>Sube una foto y mírala en cada modelo, apagada y encendida. No sale de tu móvil: no se envía a ningún sitio.</p>
            </div>
            <Probador />
          </div>
        </section>

        <section className="ancho seccion" id="modelos">
          <div className="seccion-titulo">
            <div>
              <p className="antetitulo">Los modelos</p>
              <h2>Cuatro formas de <em>encenderla</em></h2>
            </div>
            <p>Cada litofanía se hace por encargo con tu foto. Elige la forma que más te guste y pídela en Etsy.</p>
          </div>
          <div className="rejilla">
            {modelos.map((m) => (
              <article key={m.id} className="tarjeta">
                <div className="tarjeta-foto"><Forma forma={m.forma} /></div>
                <div className="tarjeta-info">
                  <h3>{m.nombre}</h3>
                  {m.precio != null && <span className="precio">desde {euros(m.precio)}</span>}
                </div>
                <p>{m.texto}</p>
                <a className="enlace-flecha" href={enlaceEtsy(m)} target="_blank" rel="noreferrer">Comprar en Etsy <Flecha /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="ancho seccion" id="como">
          <div className="seccion-titulo">
            <div>
              <p className="antetitulo">Cómo se pide</p>
              <h2>De tu móvil a <em>tu mesita</em></h2>
            </div>
            <p>Nada sale de la impresora hasta que alguien lo pide: cada litofanía se hace con calma y para una foto concreta, la tuya.</p>
          </div>
          <ol className="pasos">
            {pasos.map((paso, i) => (
              <li key={paso.titulo}>
                <span className="numero">{String(i + 1).padStart(2, "0")}</span>
                <h3>{paso.titulo}</h3>
                <p>{paso.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="consejos">
          <div className="ancho seccion">
            <div className="seccion-titulo">
              <div>
                <p className="antetitulo antetitulo-claro">Antes de elegir</p>
                <h2>Qué foto <em>funciona mejor</em></h2>
              </div>
              <p>La luz atraviesa la lámina y dibuja la foto con sus sombras. Estas fotos son las que mejor quedan.</p>
            </div>
            <ul className="consejos-lista">
              {consejos.map((c) => (
                <li key={c.titulo}>
                  <i aria-hidden="true" />
                  <h3>{c.titulo}</h3>
                  <p>{c.texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="panel-negro" id="preguntas">
          <div className="ancho seccion">
            <div className="seccion-titulo">
              <div>
                <p className="antetitulo antetitulo-claro">Preguntas frecuentes</p>
                <h2>Todo lo que nos <em>preguntáis</em></h2>
              </div>
              <p>¿No encuentras tu duda? Escríbenos a <a href={`mailto:${tienda.correo}`}>{tienda.correo}</a>.</p>
            </div>
            <div className="acordeon">
              {preguntas.map((q, i) => (
                <details key={q.p}>
                  <summary><span className="numero">{String(i + 1).padStart(2, "0")}</span>{q.p}</summary>
                  <p className="respuesta">{q.r}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="cierre">
          <div className="ancho cierre-contenido">
            <p className="antetitulo antetitulo-claro">Un regalo que se enciende</p>
            <h2>Convierte un recuerdo en <em>luz</em></h2>
            <p>Para un aniversario, un cumpleaños, el Día de la Madre o simplemente porque sí.</p>
            <div className="hero-ctas">
              <a className="boton boton-claro" href="#probador">Pruébalo con tu foto <Flecha /></a>
              <a className="enlace-flecha enlace-claro" href={tienda.etsy} target="_blank" rel="noreferrer">ir a la tienda de Etsy <Flecha /></a>
            </div>
            <ul className="confianza">
              <li>Hecho en {tienda.ciudad}</li>
              <li>Se fabrica en {tienda.plazo}</li>
              <li>{tienda.envio}</li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="pie-pagina">
        <div className="ancho pie-rejilla">
          <div>
            <a href="#inicio" className="marca"><Logo alto={17} />{tienda.nombre}</a>
            <p>Litofanías personalizadas hechas a mano en {tienda.ciudad}.</p>
          </div>
          <div>
            <h4>La web</h4>
            <a href="#probador">Probador</a>
            <a href="#modelos">Modelos</a>
            <a href="#como">Cómo se pide</a>
            <a href="#preguntas">Preguntas</a>
          </div>
          <div>
            <h4>Comprar</h4>
            <a href={tienda.etsy} target="_blank" rel="noreferrer">Tienda en Etsy</a>
          </div>
          <div>
            <h4>Contacto</h4>
            <a href={tienda.instagram.enlace} target="_blank" rel="noreferrer">Instagram {tienda.instagram.usuario}</a>
            <a href={`mailto:${tienda.correo}`}>{tienda.correo}</a>
          </div>
        </div>
        <div className="ancho pie-final">
          <span>© {new Date().getFullYear()} {tienda.nombre}</span>
          <span>Hecho en {tienda.ciudad}</span>
        </div>
      </footer>
    </>
  );
}
