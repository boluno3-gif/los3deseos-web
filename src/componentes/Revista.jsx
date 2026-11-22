import { useEffect, useRef, useState } from "react";
import { tienda, lamparas, enlaceFicha } from "../datos.js";
import { Enlace } from "../ruta.jsx";
import Logo from "./Logo.jsx";
import Precio from "./Precio.jsx";
import { tamanos } from "../fotos.js";

// Revista que pasa sus hojas deslizándolas con el dedo (o arrastrando con el ratón).
// Mientras nadie la toca, las hojas se pasan solas para que se entienda que se pueden pasar.
// Cada doble página es una lámpara: texto a la izquierda, foto a la derecha.
// La hoja k lleva delante la foto de la lámpara k-1 (o la portada de la revista)
// y detrás el texto de la lámpara k (o el cierre, en la última hoja).

const DURACION = 1400; // milisegundos que tarda una hoja en pasar
const PAUSA_AUTOMATICA = 3800; // milisegundos entre hoja y hoja cuando pasan solas
const ADELANTO = 1.8; // cuánto se adelanta la esquina de arriba al pliegue de abajo (más = más diagonal)

const limitar = (x) => Math.min(1, Math.max(0, x));
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function Portadilla() {
  return (
    <div className="revista-portadilla">
      <p className="antetitulo">Colección {new Date().getFullYear()}</p>
      <Logo alto={40} />
      <h2>{tienda.nombre}</h2>
      <p>Lámparas hechas en {tienda.ciudad}</p>
      <span className="revista-pista">Desliza para pasar la hoja ←</span>
    </div>
  );
}

function Foto({ lampara, numero }) {
  return (
    <div className="revista-foto">
      <img
        src={lampara.fotos.encendida}
        srcSet={tamanos(lampara.fotos.encendida)}
        sizes="(max-width: 1020px) 47vw, 480px"
        alt={`Lámpara ${lampara.nombre}`}
        draggable="false"
      />
      <span className="revista-folio">{String(numero).padStart(2, "0")}</span>
    </div>
  );
}

function Texto({ lampara, numero }) {
  return (
    <div className="revista-texto">
      <p className="antetitulo">N.º {String(numero).padStart(2, "0")}</p>
      <h3>{lampara.nombre}</h3>
      <p className="revista-entradilla">{lampara.escena.apagada}</p>
      <p className="revista-cuerpo">{lampara.escena.encendida}</p>
      <Precio precio={lampara.precio} etiqueta="corta" />
      <Enlace a={enlaceFicha(lampara)} className="revista-enlace" draggable="false">Ver la lámpara →</Enlace>
    </div>
  );
}

function Cierre() {
  return (
    <div className="revista-texto revista-cierre">
      <p className="antetitulo">Fin</p>
      <h3>Elige la tuya</h3>
      <p className="revista-entradilla">Todas se fabrican por encargo cuando las pides.</p>
      <a href="#catalogo" className="revista-enlace" draggable="false">Ver todas las lámparas ↓</a>
    </div>
  );
}

const hojas = [
  { delante: <Portadilla />, detras: <Texto lampara={lamparas[0]} numero={1} /> },
  ...lamparas.map((l, i) => ({
    delante: <Foto lampara={l} numero={i + 1} />,
    detras: lamparas[i + 1] ? <Texto lampara={lamparas[i + 1]} numero={i + 2} /> : <Cierre />,
  })),
];
const n = hojas.length;

// Lleva cada hoja poco a poco hasta su posición (0 = a la derecha, 1 = pasada a la izquierda)
function useGiros(objetivos, arrastre) {
  const estado = useRef(null);
  const [, setFotograma] = useState(0);
  const reducido = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  if (!estado.current) {
    estado.current = objetivos.map((o) => ({ actual: o, desde: o, hasta: o, inicio: 0, duracion: 0, sentido: 1 }));
  }
  estado.current.forEach((e, k) => {
    if (arrastre?.hoja === k) {
      // Mientras se arrastra, la hoja va pegada al dedo
      e.actual = e.desde = e.hasta = arrastre.giro;
      e.sentido = arrastre.sentido;
    } else if (e.hasta !== objetivos[k]) {
      e.desde = e.actual;
      e.hasta = objetivos[k];
      e.inicio = performance.now();
      e.duracion = reducido.current ? 0 : Math.max(350, DURACION * Math.abs(e.hasta - e.desde));
      e.sentido = e.hasta > e.desde ? 1 : -1;
    }
  });

  useEffect(() => {
    const moviendose = () => estado.current.some((e) => e.actual !== e.hasta);
    if (!moviendose()) return;
    let raf;
    function paso(ahora) {
      for (const e of estado.current) {
        if (e.actual === e.hasta) continue;
        const t = e.duracion ? limitar((ahora - e.inicio) / e.duracion) : 1;
        e.actual = t >= 1 ? e.hasta : e.desde + (e.hasta - e.desde) * suave(t);
      }
      setFotograma((f) => f + 1);
      if (moviendose()) raf = requestAnimationFrame(paso);
    }
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  });

  return estado.current.map((e) => ({ giro: e.actual, sentido: e.sentido }));
}

// Una hoja que se pasa doblándose por una línea recta, como el papel.
// Primero se levanta la esquina superior derecha; el pliegue avanza en diagonal
// hacia el lomo hasta que la hoja queda vuelta del todo.
// La parte doblada enseña el reverso, plano y reflejado: las fotos no se deforman.
function Hoja({ hoja, giro, sentido, ancho, alto, zIndex }) {
  const vuelta = giro > 0.5;

  // Sin medidas todavía: hoja simple, a la derecha o a la izquierda
  if (!ancho || !alto) {
    return (
      <div className="revista-hoja" style={{ zIndex }}>
        {vuelta
          ? <div className="revista-cara" style={{ transform: "translateX(-100%)" }}>{hoja.detras}</div>
          : <div className="revista-cara revista-delante">{hoja.delante}</div>}
      </div>
    );
  }

  // Dónde corta el pliegue el borde de arriba y el de abajo (0 = lomo, ancho = borde exterior).
  // Arriba va por delante de abajo: por eso el pliegue sale en diagonal desde la esquina.
  const adelantado = 1 - Math.pow(1 - giro, ADELANTO);
  const retrasado = Math.pow(giro, ADELANTO);
  const [arriba, abajo] = sentido >= 0 ? [adelantado, retrasado] : [retrasado, adelantado];
  const xa = ancho * (1 - arriba);
  const xb = ancho * (1 - abajo);

  // Reflejo respecto a la línea del pliegue
  const largo = Math.hypot(xb - xa, alto);
  const dx = (xb - xa) / largo;
  const dy = alto / largo;
  const a = dx * dx - dy * dy;
  const b = 2 * dx * dy;
  const reflejo = `matrix(${a}, ${b}, ${b}, ${-a}, ${xa - a * xa}, ${-b * xa})`;

  const recorteDelante = `polygon(0 0, ${xa}px 0, ${xb}px ${alto}px, 0 ${alto}px)`;
  const recorteSolapa = `polygon(${xa}px 0, ${ancho}px 0, ${ancho}px ${alto}px, ${xb}px ${alto}px)`;

  // Sombras a lo largo del pliegue
  const fuerza = Math.sin(Math.PI * giro);
  const nx = dy;
  const ny = -dx;
  const angulo = (Math.atan2(nx, -ny) * 180) / Math.PI;
  const recorrido = Math.abs(ancho * nx) + Math.abs(alto * ny);
  const inicioX = ancho / 2 - (nx * recorrido) / 2;
  const inicioY = alto / 2 - (ny * recorrido) / 2;
  const pliegue = (((xa - inicioX) * nx + (0 - inicioY) * ny) / recorrido) * 100;
  const sombraDelante = `linear-gradient(${angulo}deg, transparent ${pliegue - 14}%, rgba(43,36,32,${0.3 * fuerza}) ${pliegue}%)`;
  const sombraSolapa = `linear-gradient(${angulo}deg, rgba(43,36,32,${0.28 * fuerza}) ${pliegue}%, rgba(255,250,240,${0.18 * fuerza}) ${pliegue + 10}%, rgba(43,36,32,${0.1 * fuerza}) ${pliegue + 45}%)`;

  return (
    <div className="revista-hoja" style={{ zIndex }}>
      {giro < 1 && (
        <div className="revista-cara revista-delante" style={{ clipPath: recorteDelante }} inert={vuelta}>
          {hoja.delante}
          {fuerza > 0.01 && <div className="revista-capa" style={{ background: sombraDelante }} />}
        </div>
      )}
      {giro > 0 && (
        <div className="revista-solapa" style={fuerza > 0.01 ? { filter: `drop-shadow(0 4px ${14 * fuerza}px rgba(0,0,0,${0.35 * fuerza}))` } : undefined}>
          <div className="revista-cara revista-detras" style={{ transform: reflejo, clipPath: recorteSolapa }} inert={!vuelta}>
            <div className="revista-espejo">{hoja.detras}</div>
            {fuerza > 0.01 && <div className="revista-capa" style={{ background: sombraSolapa }} />}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Revista() {
  const libro = useRef(null);
  const gesto = useRef(null); // datos del dedo mientras se arrastra
  const [pasadas, setPasadas] = useState(0); // hojas ya pasadas a la izquierda
  const [arrastre, setArrastre] = useState(null); // { hoja, giro, sentido } mientras se arrastra
  const [activa, setActiva] = useState(0); // última hoja movida: va por encima de las demás
  const [tocada, setTocada] = useState(false); // en cuanto alguien la toca, deja de pasar sola
  const [visible, setVisible] = useState(false);

  const [medidas, setMedidas] = useState({ ancho: 0, alto: 0 }); // tamaño de una página

  // Mide la página para calcular el pliegue
  useEffect(() => {
    const medir = () => setMedidas({ ancho: libro.current.offsetWidth / 2, alto: libro.current.offsetHeight });
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(libro.current);
    return () => observador.disconnect();
  }, []);

  const giros = useGiros(hojas.map((_, k) => (k < pasadas ? 1 : 0)), arrastre);

  // Cerrada al principio y al final: se ve una sola cara, centrada
  const abiertas = giros.reduce((suma, g) => suma + g.giro, 0);
  const desplazamiento = abiertas < 1 ? -25 * (1 - abiertas) : abiertas > n - 1 ? 25 * (abiertas - (n - 1)) : 0;

  // Solo pasa hojas sola cuando se ve en pantalla
  useEffect(() => {
    const observador = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.5 });
    observador.observe(libro.current);
    return () => observador.disconnect();
  }, []);

  useEffect(() => {
    if (tocada || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const temporizador = setInterval(() => {
      setPasadas((actual) => {
        // Al llegar al final vuelve a la portada y empieza otra vez
        const siguiente = actual >= n ? 0 : actual + 1;
        setActiva(siguiente > actual ? actual : 0);
        return siguiente;
      });
    }, PAUSA_AUTOMATICA);
    return () => clearInterval(temporizador);
  }, [tocada, visible]);

  function irA(nuevas) {
    const destino = Math.min(n, Math.max(0, nuevas));
    if (destino === pasadas) return;
    setActiva(destino > pasadas ? pasadas : destino);
    setPasadas(destino);
  }

  function pasarConBoton(salto) {
    setTocada(true);
    irA(pasadas + salto);
  }

  function alPulsar(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    setTocada(true);
    gesto.current = { x: e.clientX, y: e.clientY, id: e.pointerId, hoja: null, movido: false };
  }

  function alMover(e) {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;

    // Decide si el gesto es horizontal (pasar hoja) o vertical (bajar la página)
    if (g.hoja === null) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) { gesto.current = null; return; }
      const hacia = dx < 0 ? "delante" : "atras";
      if (hacia === "delante" && pasadas === n) { gesto.current = null; return; }
      if (hacia === "atras" && pasadas === 0) { gesto.current = null; return; }
      g.hacia = hacia;
      g.hoja = hacia === "delante" ? pasadas : pasadas - 1;
      g.movido = true;
      libro.current.setPointerCapture(e.pointerId);
      setActiva(g.hoja);
    }

    const ancho = libro.current.offsetWidth / 2;
    const giro = g.hacia === "delante" ? limitar(-dx / ancho) : 1 - limitar(dx / ancho);
    setArrastre({ hoja: g.hoja, giro, sentido: g.hacia === "delante" ? 1 : -1 });
  }

  function alSoltar(e) {
    const g = gesto.current;
    if (!g || g.id !== e.pointerId) return;
    gesto.current = g.movido ? { movido: true } : null;
    if (g.hoja === null || !arrastre) { setArrastre(null); return; }
    const pasada = (arrastre.giro > 0.35 && g.hacia === "delante") || (arrastre.giro > 0.65 && g.hacia === "atras");
    setPasadas(pasada ? g.hoja + 1 : g.hoja);
    setArrastre(null);
  }

  // Con el teclado: flechas izquierda y derecha
  function alTeclear(e) {
    if (e.key === "ArrowRight") { pasarConBoton(1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { pasarConBoton(-1); e.preventDefault(); }
  }

  // Tras arrastrar, que el dedo al soltarse sobre un enlace no lo abra
  function alHacerClic(e) {
    if (gesto.current?.movido) {
      e.preventDefault();
      e.stopPropagation();
      gesto.current = null;
    }
  }

  return (
    <section className="revista" aria-label="Revista de lámparas">
      <div
        ref={libro}
        className={`revista-libro${arrastre ? " arrastrando" : ""}`}
        style={{ transform: `translateX(${desplazamiento}%)` }}
        tabIndex={0}
        aria-roledescription="revista"
        aria-label="Desliza o usa las flechas del teclado para pasar las hojas"
        onKeyDown={alTeclear}
        onPointerDown={alPulsar}
        onPointerMove={alMover}
        onPointerUp={alSoltar}
        onPointerCancel={alSoltar}
        onClickCapture={alHacerClic}
      >
        {hojas.map((hoja, k) => {
          const { giro, sentido } = giros[k];
          return (
            <Hoja
              key={k}
              hoja={hoja}
              giro={giro}
              sentido={sentido}
              ancho={medidas.ancho}
              alto={medidas.alto}
              zIndex={k === activa ? n + 2 : giro > 0.5 ? k + 1 : n - k + 1}
            />
          );
        })}
      </div>

      <div className="revista-mandos">
        <button type="button" onClick={() => pasarConBoton(-1)} disabled={pasadas === 0} aria-label="Hoja anterior">←</button>
        <span aria-live="polite">{pasadas === 0 ? "Portada" : pasadas === n ? "Fin" : `${pasadas} / ${n - 1}`}</span>
        <button type="button" onClick={() => pasarConBoton(1)} disabled={pasadas === n} aria-label="Hoja siguiente">→</button>
      </div>
    </section>
  );
}
