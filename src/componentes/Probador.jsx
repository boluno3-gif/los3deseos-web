import { useEffect, useRef, useState } from "react";
import { dibujarLitofania, dibujarCilindro, proporcion } from "../litofania.js";
import { encuadreDeCaja } from "../fondo.js";
import Recortador from "./Recortador.jsx";
import { modelos, enlaceEtsy } from "../datos.js";
import { ejemplos, cargarImagen } from "../ejemplos.js";

// Probador: el cliente sube una foto y ve cómo quedaría como litofanía,
// en cada forma y apagada o encendida. La foto se queda en su móvil u ordenador.

// Encuadre de la foto: tamaño (zoom) y posición (x, y). Se puede achicar hasta la mitad y agrandar hasta 4 veces.
const ZOOM_MIN = 0.5;
const ZOOM_MAX = 4;
const CENTRADA = { zoom: 1, x: 0, y: 0 };
const limitar = (v, min, max) => Math.min(max, Math.max(min, v));

const FORMAS = [
  { id: "luna", nombre: "Luna" },
  { id: "cuadro", nombre: "Cuadro" },
  { id: "cilindro", nombre: "Cilindro" },
  { id: "corazon", nombre: "Corazón" },
];

export default function Probador() {
  const lienzo = useRef(null);
  const [foto, setFoto] = useState(null); // imagen subida por el cliente
  const [forma, setForma] = useState("luna");
  const [encendida, setEncendida] = useState(true);
  const [orientacion, setOrientacion] = useState("horizontal"); // para el cuadro y el cilindro
  const [error, setError] = useState("");
  const [ejemplo, setEjemplo] = useState(ejemplos[0].id); // foto de ejemplo elegida
  const [imagenEjemplo, setImagenEjemplo] = useState(null);
  const [encuadre, setEncuadre] = useState(CENTRADA);
  const punteros = useRef(new Map()); // dedos (o ratón) que están tocando la foto
  const inicioGesto = useRef(null);

  // Cilindro en 3D: gira solo y se puede girar arrastrando
  const [vista3d, setVista3d] = useState(true); // de entrada, en 3D girando
  const en3d = forma === "cilindro" && vista3d;
  const giro = useRef(0); // ángulo del cilindro
  const textura = useRef(null); // la litofanía en plano, que envuelve el cilindro
  const pausaGiro = useRef(0); // hasta cuándo no gira solo (después de girarlo a mano)
  // Con las fotos de ejemplo, el cilindro lleva otra foto de ejemplo por detrás
  const [imagenTrasera, setImagenTrasera] = useState(null);
  const trasera = useRef(null);
  const dibujar3d = () => dibujarCilindro(lienzo.current, textura.current, giro.current, encendida, trasera.current);

  useEffect(() => {
    if (foto) { setImagenTrasera(null); return; }
    let vigente = true;
    const i = ejemplos.findIndex((e) => e.id === ejemplo);
    cargarImagen(ejemplos[(i + 1) % ejemplos.length].src).then((img) => vigente && setImagenTrasera(img));
    return () => { vigente = false; };
  }, [foto, ejemplo]);

  // Recorte: quita el fondo y deja solo a las personas, el animal o el objeto.
  // Se hace en el editor (otra pantalla), donde además se puede retocar con goma y pincel.
  const [sinFondo, setSinFondo] = useState(false);
  const [recorte, setRecorte] = useState(null); // { de: foto original, imagen: foto sin fondo, caja, mascara }
  const [editando, setEditando] = useState(false);
  const imagen = foto ?? imagenEjemplo;
  const recorteListo = sinFondo && recorte?.de === imagen;

  // Encuadre: sin fondo, el protagonista queda centrado y entero en la forma; si no, la foto centrada.
  // Se vuelve a colocar al cambiar de foto, de forma o de orientación.
  useEffect(() => {
    if (!imagen) return;
    if (recorteListo) {
      setEncuadre(encuadreDeCaja(recorte.caja, recorte.imagen, proporcion(forma, recorte.imagen, orientacion), ZOOM_MIN, ZOOM_MAX));
    } else if (!sinFondo) {
      setEncuadre(CENTRADA);
    }
  }, [imagen, recorteListo, recorte, forma, orientacion, sinFondo]);

  useEffect(() => {
    let vigente = true;
    cargarImagen(ejemplos.find((e) => e.id === ejemplo).src).then((img) => vigente && setImagenEjemplo(img));
    return () => { vigente = false; };
  }, [ejemplo]);

  useEffect(() => {
    const img = recorteListo ? recorte.imagen : imagen;
    if (!img) return;
    if (en3d) {
      if (!textura.current) textura.current = document.createElement("canvas");
      dibujarLitofania(textura.current, img, forma, encendida, orientacion, encuadre, true);
      if (imagenTrasera && !foto) {
        if (!trasera.current) trasera.current = document.createElement("canvas");
        dibujarLitofania(trasera.current, imagenTrasera, forma, encendida, orientacion, CENTRADA, true);
      } else {
        trasera.current = null;
      }
      dibujar3d();
    } else {
      dibujarLitofania(lienzo.current, img, forma, encendida, orientacion, encuadre);
    }
  }, [imagen, recorteListo, recorte, forma, encendida, orientacion, encuadre, en3d, imagenTrasera, foto]); // eslint-disable-line react-hooks/exhaustive-deps

  // En 3D el cilindro da vueltas despacio (salvo si la persona prefiere menos movimiento)
  useEffect(() => {
    if (!en3d) return;
    const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let antes = performance.now();
    let id = requestAnimationFrame(function paso(ahora) {
      const dt = Math.min(0.1, (ahora - antes) / 1000);
      antes = ahora;
      if (!quieto && !inicioGesto.current && ahora > pausaGiro.current && textura.current?.width) {
        giro.current += dt * 0.45;
        dibujar3d();
      }
      id = requestAnimationFrame(paso);
    });
    return () => cancelAnimationFrame(id);
  }, [en3d, encendida]); // eslint-disable-line react-hooks/exhaustive-deps

  // Rueda del ratón: agranda o achica (hace falta "passive: false" para que no baje la página)
  useEffect(() => {
    const c = lienzo.current;
    const alRodar = (e) => {
      e.preventDefault();
      setEncuadre((en) => ({ ...en, zoom: limitar(en.zoom * Math.exp(-e.deltaY * 0.0015), ZOOM_MIN, ZOOM_MAX) }));
    };
    c.addEventListener("wheel", alRodar, { passive: false });
    return () => c.removeEventListener("wheel", alRodar);
  }, []);

  // Arrastrar con un dedo o el ratón mueve la foto; con dos dedos (pellizcar) la agranda o achica
  function empezarGesto() {
    const p = [...punteros.current.values()];
    const medio = { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length };
    const distancia = p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
    inicioGesto.current = { medio, distancia, encuadre, giro: giro.current };
  }
  function alPulsar(e) {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona */ }
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    empezarGesto();
  }
  function alMover(e) {
    if (!punteros.current.has(e.pointerId) || !inicioGesto.current) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const p = [...punteros.current.values()];
    const g = inicioGesto.current;
    const caja = e.currentTarget.getBoundingClientRect();
    const medio = { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length };
    if (en3d) {
      // En 3D, arrastrar a los lados gira el cilindro (la foto sigue al dedo)
      giro.current = g.giro - (medio.x - g.medio.x) / (caja.width / 2);
      if (textura.current?.width) dibujar3d();
      return;
    }
    const zoom = p.length > 1 && g.distancia > 0
      ? limitar(g.encuadre.zoom * (Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / g.distancia), ZOOM_MIN, ZOOM_MAX)
      : g.encuadre.zoom;
    setEncuadre({
      zoom,
      x: limitar(g.encuadre.x + (medio.x - g.medio.x) / caja.width, -1.5, 1.5),
      y: limitar(g.encuadre.y + (medio.y - g.medio.y) / caja.height, -1.5, 1.5),
    });
  }
  function alSoltar(e) {
    punteros.current.delete(e.pointerId);
    if (punteros.current.size) empezarGesto();
    else {
      inicioGesto.current = null;
      pausaGiro.current = performance.now() + 2500; // después de girarlo a mano, espera un poco
    }
  }

  function elegirEjemplo(id) {
    setFoto(null);
    setSinFondo(false);
    setEjemplo(id);
    const e = ejemplos.find((x) => x.id === id);
    cargarImagen(e.src).then((img) => setOrientacion(img.width >= img.height ? "horizontal" : "vertical"));
  }

  function alElegir(e) {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    const img = new Image();
    const url = URL.createObjectURL(archivo);
    img.onload = () => {
      setFoto(img);
      setSinFondo(false);
      // El cuadro se pone al principio en la misma orientación que la foto
      setOrientacion(img.width >= img.height ? "horizontal" : "vertical");
      setEncendida(true);
      setError("");
      URL.revokeObjectURL(url);
    };
    img.onerror = () => setError("No se ha podido abrir esa foto. Prueba con otra en JPG o PNG.");
    img.src = url;
  }

  const modelo = modelos.find((m) => m.forma === forma);

  return (
    <div className="probador">
      <div className={`probador-escena ${encendida ? "encendida" : "apagada"} forma-${forma} ${orientacion}${en3d ? " en-3d" : ""}`}>
        <div className="probador-pieza">
          <canvas
            ref={lienzo}
            width="520"
            height="390"
            role="img"
            className="probador-lienzo"
            onPointerDown={alPulsar}
            onPointerMove={alMover}
            onPointerUp={alSoltar}
            onPointerCancel={alSoltar}
            aria-label={`Vista de ${foto ? "tu foto" : "la foto de ejemplo"} como litofanía con forma de ${forma}, ${encendida ? "encendida" : "apagada"}`}
          />
          <span className="probador-peana" aria-hidden="true" />
        </div>

        {/* Horizontal o vertical: debajo de la pieza, con el cuadro y el cilindro */}
        {(forma === "cuadro" || forma === "cilindro") && (
          <div className="selector selector-orientacion" role="group" aria-label="Orientación">
            <button type="button" aria-pressed={orientacion === "horizontal"} onClick={() => setOrientacion("horizontal")}>
              <i className="icono-orientacion horizontal" aria-hidden="true" />Horizontal
            </button>
            <button type="button" aria-pressed={orientacion === "vertical"} onClick={() => setOrientacion("vertical")}>
              <i className="icono-orientacion vertical" aria-hidden="true" />Vertical
            </button>
          </div>
        )}

        {/* El cilindro se puede ver en plano (para colocar la foto) o en 3D, girando */}
        {forma === "cilindro" && (
          <div className="selector selector-orientacion" role="group" aria-label="Vista del cilindro">
            <button type="button" aria-pressed={vista3d} onClick={() => setVista3d(true)}>
              <i className="icono-auto" aria-hidden="true">↻</i>Girar en 3D
            </button>
            <button type="button" aria-pressed={!vista3d} onClick={() => setVista3d(false)}>Vista plana</button>
          </div>
        )}

        {/* Tamaño y posición de la foto, en todas las formas */}
        <div className="ajustes">
          <label className="ajustes-zoom">
            <span>Tamaño</span>
            <input
              type="range"
              min={ZOOM_MIN * 100}
              max={ZOOM_MAX * 100}
              value={Math.round(encuadre.zoom * 100)}
              onChange={(e) => setEncuadre((en) => ({ ...en, zoom: e.target.value / 100 }))}
            />
          </label>
          <button type="button" className="ajustes-centrar" onClick={() => setEncuadre(CENTRADA)}>Centrar</button>
        </div>
        <div className="selector selector-orientacion">
          {recorteListo ? (
            <>
              <button type="button" aria-pressed="true" onClick={() => setEditando(true)}>
                <i className="icono-auto" aria-hidden="true">✎</i>Editar recorte
              </button>
              <button type="button" onClick={() => setSinFondo(false)}>Quitar recorte</button>
            </>
          ) : (
            <button type="button" disabled={!imagen} onClick={() => setEditando(true)}>
              <i className="icono-auto" aria-hidden="true">✦</i>Recorte automático
            </button>
          )}
        </div>
        {editando && imagen && (
          <Recortador
            imagen={imagen}
            mascaraInicial={recorte?.de === imagen ? recorte.mascara : null}
            suavizadoInicial={recorte?.de === imagen ? recorte.suavizado : 0}
            onListo={(r) => { setRecorte({ de: imagen, ...r }); setSinFondo(true); setEditando(false); }}
            onCerrar={() => setEditando(false)}
          />
        )}
        <p className="ajustes-ayuda">{en3d ? "Arrastra a los lados para girar el cilindro." : "Arrastra la foto para moverla."}</p>
      </div>

      <div className="probador-mandos">
        <div className="selector" role="group" aria-label="Forma">
          {FORMAS.map((f) => (
            <button key={f.id} type="button" aria-pressed={forma === f.id} onClick={() => setForma(f.id)}>
              {f.nombre}
            </button>
          ))}
        </div>

        <div className="selector selector-luz" role="group" aria-label="Luz">
          <button type="button" aria-pressed={!encendida} onClick={() => setEncendida(false)}>Apagada</button>
          <button type="button" aria-pressed={encendida} onClick={() => setEncendida(true)}>Encendida</button>
        </div>

        <div className="ejemplos">
          <p>{foto ? "O vuelve a un ejemplo:" : "Prueba con un ejemplo:"}</p>
          <div className="ejemplos-fila">
            {ejemplos.map((e) => (
              <button key={e.id} type="button" aria-pressed={!foto && ejemplo === e.id} onClick={() => elegirEjemplo(e.id)}>
                <img src={e.src} alt="" />
                <span>{e.nombre}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="boton boton-claro subir">
          <input type="file" accept="image/*" onChange={alElegir} />
          {foto ? "Probar con otra foto" : "Sube tu foto"}
        </label>
        {error && <p className="probador-error" role="alert">{error}</p>}
        <p className="nota">La vista es orientativa: la pieza real tiene aún más detalle.</p>

        {modelo && (
          <a className="enlace-flecha enlace-claro" href={enlaceEtsy(modelo)} target="_blank" rel="noreferrer">
            Pedir {modelo.nombre.toLowerCase()} en Etsy <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </div>
  );
}
