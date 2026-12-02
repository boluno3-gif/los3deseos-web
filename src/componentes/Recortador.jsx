import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { quitarFondo } from "../fondo.js";

// Editor del recorte: ocupa toda la pantalla, como otra página (el botón "atrás" del móvil lo cierra).
// La inteligencia artificial quita el fondo y después se puede retocar a mano:
// la goma borra lo que sobra y el pincel recupera lo que falta.

const MAX_LADO = 1200; // tamaño máximo con el que se edita
const MAX_DESHACER = 12;

// Difumina la transparencia de la máscara (tres pasadas de media: parecido a un desenfoque suave)
function difuminar(alfa, W, H, r) {
  const a = alfa, b = new Float32Array(W * H);
  for (let pasada = 0; pasada < 3; pasada++) {
    for (let y = 0; y < H; y++) { // en horizontal
      const fila = y * W;
      let suma = 0;
      for (let x = -r; x <= r; x++) suma += a[fila + Math.min(W - 1, Math.max(0, x))];
      for (let x = 0; x < W; x++) {
        b[fila + x] = suma / (2 * r + 1);
        suma += a[fila + Math.min(W - 1, x + r + 1)] - a[fila + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < W; x++) { // en vertical
      let suma = 0;
      for (let y = -r; y <= r; y++) suma += b[Math.min(H - 1, Math.max(0, y)) * W + x];
      for (let y = 0; y < H; y++) {
        a[y * W + x] = suma / (2 * r + 1);
        suma += b[Math.min(H - 1, y + r + 1) * W + x] - b[Math.max(0, y - r) * W + x];
      }
    }
  }
  return a;
}

export default function Recortador({ imagen, mascaraInicial, suavizadoInicial = 0, onListo, onCerrar }) {
  const vista = useRef(null);
  const trabajo = useRef(null); // { W, H, mascara, temp }
  const trazo = useRef(null); // trazo en curso { id, x, y }
  const cursor = useRef(null); // círculo que sigue al ratón
  const resultado = useRef(null);
  const suave = useRef(null); // máscara con el borde degradado (null si no hay degradado)
  const avisos = useRef({});
  avisos.current = { onListo, onCerrar };

  const [estado, setEstado] = useState("cargando"); // cargando | listo | error
  const [herramienta, setHerramienta] = useState("goma");
  const [grosor, setGrosor] = useState(26); // tamaño del pincel en la pantalla
  const [historial, setHistorial] = useState([]); // para deshacer
  const [suavizado, setSuavizado] = useState(suavizadoInicial); // degradado del borde, de 0 a 100
  const [verBlanco, setVerBlanco] = useState(false); // ver el resultado sobre blanco, como en la litofanía
  const [version, setVersion] = useState(0); // cambia cada vez que cambia la máscara

  // Se abre como otra página: "atrás" o Escape cierran sin cambios
  useEffect(() => {
    history.pushState({ recortador: true }, "");
    const alVolver = () => {
      const r = resultado.current;
      if (r) avisos.current.onListo(r);
      else avisos.current.onCerrar();
    };
    const alTeclear = (e) => e.key === "Escape" && history.back();
    window.addEventListener("popstate", alVolver);
    window.addEventListener("keydown", alTeclear);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("popstate", alVolver);
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
    };
  }, []);

  // Prepara la zona de trabajo y la máscara (la del recorte anterior o una nueva de la IA)
  function preparar() {
    const W0 = imagen.naturalWidth || imagen.width;
    const H0 = imagen.naturalHeight || imagen.height;
    const f = Math.min(1, MAX_LADO / Math.max(W0, H0));
    const W = Math.round(W0 * f), H = Math.round(H0 * f);
    const nuevo = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; return c; };
    trabajo.current = { W, H, mascara: nuevo(), temp: nuevo() };
    vista.current.width = W;
    vista.current.height = H;
    setEstado("cargando");
    const origen = mascaraInicial ? Promise.resolve(mascaraInicial) : quitarFondo(imagen).then((r) => r.mascara);
    origen.then(
      (m) => { ponerMascara(m); setEstado("listo"); },
      () => setEstado("error"),
    );
  }
  useEffect(preparar, []); // eslint-disable-line react-hooks/exhaustive-deps

  function ctxMascara() {
    return trabajo.current.mascara.getContext("2d", { willReadFrequently: true });
  }
  function ponerMascara(m) {
    const { W, H } = trabajo.current;
    const c = ctxMascara();
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, W, H);
    c.drawImage(m, 0, 0, W, H);
    setVersion((v) => v + 1);
  }

  // Prepara la máscara con el borde degradado cuando cambia el degradado o la máscara
  useEffect(() => {
    const t = trabajo.current;
    if (estado !== "listo" || !t) return;
    if (!suavizado) { suave.current = null; pintar(); return; }
    const { W, H } = t;
    const datos = ctxMascara().getImageData(0, 0, W, H);
    const alfa = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) alfa[i] = datos.data[i * 4 + 3];
    const r = Math.max(1, Math.round((suavizado / 100) * Math.max(W, H) * 0.02));
    difuminar(alfa, W, H, r);
    for (let i = 0; i < W * H; i++) datos.data[i * 4 + 3] = alfa[i];
    if (!suave.current) suave.current = document.createElement("canvas");
    suave.current.width = W;
    suave.current.height = H;
    suave.current.getContext("2d").putImageData(datos, 0, 0);
    pintar();
  }, [suavizado, version, estado]); // eslint-disable-line react-hooks/exhaustive-deps

  // Dibuja la vista: lo que se queda, nítido; lo que se quita, apagado al fondo
  function pintar() {
    const t = trabajo.current;
    if (!t || !vista.current) return;
    const { W, H, mascara, temp } = t;
    const c = vista.current.getContext("2d");
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.fillStyle = verBlanco ? "#fff" : "#1c1612";
    c.fillRect(0, 0, W, H);
    if (!verBlanco) {
      c.globalAlpha = 0.28;
      c.drawImage(imagen, 0, 0, W, H);
      c.globalAlpha = 1;
    }
    const tc = temp.getContext("2d");
    tc.globalCompositeOperation = "source-over";
    tc.clearRect(0, 0, W, H);
    tc.drawImage(imagen, 0, 0, W, H);
    tc.globalCompositeOperation = "destination-in";
    // mientras se pinta se ve la máscara sin degradar (es más rápido); al soltar, ya degradada
    tc.drawImage(trazo.current || !suave.current ? mascara : suave.current, 0, 0);
    c.drawImage(temp, 0, 0);
    const p = cursor.current;
    if (p) {
      c.beginPath();
      c.arc(p.x, p.y, p.radio, 0, Math.PI * 2);
      c.lineWidth = 3 * p.escala;
      c.strokeStyle = "rgba(0,0,0,.6)";
      c.stroke();
      c.lineWidth = 1.5 * p.escala;
      c.strokeStyle = herramienta === "goma" ? "#fff" : "#E2B48A";
      c.stroke();
    }
  }
  useEffect(() => { if (estado === "listo") pintar(); });

  // Posición del dedo o el ratón en píxeles de la zona de trabajo
  function posicion(e) {
    const r = vista.current.getBoundingClientRect();
    const { W, H } = trabajo.current;
    const escala = W / r.width;
    return { x: (e.clientX - r.left) * escala, y: (e.clientY - r.top) * (H / r.height), escala, radio: (grosor / 2) * escala };
  }

  function trazar(desde, hasta) {
    const c = ctxMascara();
    c.globalCompositeOperation = herramienta === "goma" ? "destination-out" : "source-over";
    c.strokeStyle = c.fillStyle = "#000";
    c.lineWidth = hasta.radio * 2;
    c.lineCap = c.lineJoin = "round";
    c.beginPath();
    c.moveTo(desde.x, desde.y);
    c.lineTo(hasta.x, hasta.y);
    c.stroke();
    c.beginPath();
    c.arc(hasta.x, hasta.y, hasta.radio, 0, Math.PI * 2);
    c.fill();
  }

  function guardarPaso() {
    const { W, H } = trabajo.current;
    const copia = ctxMascara().getImageData(0, 0, W, H);
    setHistorial((h) => [...h.slice(-(MAX_DESHACER - 1)), copia]);
  }

  function alPulsar(e) {
    if (estado !== "listo" || trazo.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sin captura también funciona */ }
    guardarPaso();
    const p = posicion(e);
    trazo.current = { id: e.pointerId, ...p };
    trazar(p, p);
    pintar();
  }
  function alMover(e) {
    if (estado !== "listo") return;
    const p = posicion(e);
    cursor.current = e.pointerType === "touch" ? null : p;
    if (trazo.current?.id === e.pointerId) {
      trazar(trazo.current, p);
      trazo.current = { id: e.pointerId, ...p };
    }
    pintar();
  }
  function alSoltar(e) {
    if (trazo.current?.id === e.pointerId) { trazo.current = null; setVersion((v) => v + 1); }
  }
  function alSalir() {
    cursor.current = null;
    pintar();
  }

  function deshacerPaso() {
    const ultimo = historial[historial.length - 1];
    if (!ultimo) return;
    ctxMascara().putImageData(ultimo, 0, 0);
    setHistorial((h) => h.slice(0, -1));
    setVersion((v) => v + 1);
  }

  function empezarDeNuevo() {
    guardarPaso();
    setEstado("cargando");
    quitarFondo(imagen).then(
      (r) => { ponerMascara(r.mascara); setEstado("listo"); },
      () => setEstado("error"),
    );
  }

  // "Listo": foto con el fondo en blanco, el rectángulo del protagonista y la máscara para volver a editar
  function terminar() {
    const { W, H, mascara } = trabajo.current;
    const salida = document.createElement("canvas");
    salida.width = W;
    salida.height = H;
    const c = salida.getContext("2d");
    c.drawImage(imagen, 0, 0, W, H);
    c.globalCompositeOperation = "destination-in";
    c.drawImage(suave.current ?? mascara, 0, 0);
    c.globalCompositeOperation = "destination-over";
    c.fillStyle = "#fff";
    c.fillRect(0, 0, W, H);

    const datos = ctxMascara().getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        if (datos[(y * W + x) * 4 + 3] > 127) {
          if (x < x0) x0 = x; if (x > x1) x1 = x;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
        }
      }
    }
    const caja = x1 < 0 ? { x: 0, y: 0, ancho: W, alto: H } : { x: x0, y: y0, ancho: x1 - x0 + 1, alto: y1 - y0 + 1 };

    const copia = document.createElement("canvas");
    copia.width = W;
    copia.height = H;
    copia.getContext("2d").drawImage(mascara, 0, 0);

    resultado.current = { imagen: salida, caja, mascara: copia, suavizado };
    history.back(); // cierra el editor (y así el botón "atrás" no vuelve a abrirlo)
  }

  return createPortal(
    <div className="recortador" role="dialog" aria-modal="true" aria-label="Editar el recorte">
      <div className="recortador-barra">
        <button type="button" className="recortador-cancelar" onClick={() => history.back()}>Cancelar</button>
        <h2>Recorte</h2>
        <button type="button" className="boton boton-claro boton-pequeno" disabled={estado !== "listo"} onClick={terminar}>Listo</button>
      </div>

      <div className="recortador-zona">
        <canvas
          ref={vista}
          className={`recortador-lienzo${estado === "listo" ? "" : " oculto"}`}
          onPointerDown={alPulsar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alSoltar}
          onPointerLeave={alSalir}
        />
        {estado === "cargando" && (
          <p className="recortador-aviso"><span className="recortador-girando" aria-hidden="true" />Quitando el fondo… La primera vez tarda un poco más.</p>
        )}
        {estado === "error" && (
          <div className="recortador-aviso" role="alert">
            <p>No se ha podido quitar el fondo. Revisa tu conexión a internet.</p>
            <button type="button" className="boton boton-claro boton-pequeno" onClick={preparar}>Volver a intentarlo</button>
          </div>
        )}
      </div>

      <div className="recortador-herramientas">
        <p className="recortador-ayuda">
          {herramienta === "goma"
            ? <><strong>Goma:</strong> pásala por encima del fondo que se haya quedado para borrarlo.</>
            : <><strong>Pincel:</strong> pásalo por encima de lo que se haya borrado sin querer para recuperarlo.</>}
        </p>
        <div className="recortador-fila">
          <div className="selector" role="group" aria-label="Herramienta">
            <button type="button" aria-pressed={herramienta === "goma"} onClick={() => setHerramienta("goma")}>Goma</button>
            <button type="button" aria-pressed={herramienta === "pincel"} onClick={() => setHerramienta("pincel")}>Pincel</button>
          </div>
          <label className="ajustes-zoom recortador-grosor">
            <span>Tamaño</span>
            <input type="range" min="6" max="90" value={grosor} onChange={(e) => setGrosor(Number(e.target.value))} />
            <i style={{ width: grosor / 3 + 6, height: grosor / 3 + 6 }} aria-hidden="true" />
          </label>
        </div>
        <div className="recortador-fila">
          <label className="ajustes-zoom recortador-grosor">
            <span>Degradado del borde</span>
            <input type="range" min="0" max="100" value={suavizado} onChange={(e) => setSuavizado(Number(e.target.value))} />
          </label>
          <button type="button" className="ajustes-centrar" aria-pressed={verBlanco} onClick={() => setVerBlanco((v) => !v)}>
            {verBlanco ? "Ver para editar" : "Ver sobre blanco"}
          </button>
        </div>
        <div className="recortador-fila">
          <button type="button" className="ajustes-centrar" disabled={!historial.length || estado !== "listo"} onClick={deshacerPaso}>Deshacer</button>
          <button type="button" className="ajustes-centrar" disabled={estado !== "listo"} onClick={empezarDeNuevo}>Volver al recorte automático</button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
