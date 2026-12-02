// Recorte automático: separa lo principal de la foto (personas, un animal o un objeto)
// y quita el fondo, que queda blanco. En la litofanía el blanco es la parte fina:
// se ilumina entera y solo destaca el protagonista.
//
// Usa U²-Net (versión pequeña, "u2netp", licencia Apache 2.0), un modelo de inteligencia
// artificial que funciona dentro del navegador con onnxruntime-web (licencia MIT).
// La foto no se envía a ningún sitio. El modelo (4,5 MB, en public/modelos/) y el motor
// (unos 14 MB, lo incluye Vite al construir la web) solo se descargan la primera vez
// que alguien pulsa "Recorte automático".

const LADO = 320; // el modelo trabaja con imágenes de 320 × 320

let cargando = null;
function cargarModelo() {
  if (!cargando) {
    cargando = (async () => {
      const ort = await import("onnxruntime-web/wasm");
      ort.env.wasm.numThreads = 1;
      const sesion = await ort.InferenceSession.create("/modelos/u2netp.onnx");
      return { ort, sesion };
    })();
    cargando.catch(() => { cargando = null; }); // si falla, se puede volver a intentar
  }
  return cargando;
}

const hechos = new WeakMap(); // cada foto se recorta una sola vez

// Devuelve { imagen, caja }:
//   imagen: la foto con el fondo en blanco (un canvas del mismo tamaño que la foto)
//   caja:   el rectángulo que ocupa el protagonista, en píxeles de la foto
//   mascara: canvas de 320 × 320 cuya transparencia marca el protagonista (para retocarlo a mano)
export function quitarFondo(img) {
  if (!hechos.has(img)) {
    const p = recortar(img);
    hechos.set(img, p);
    p.catch(() => hechos.delete(img));
  }
  return hechos.get(img);
}

async function recortar(img) {
  const { ort, sesion } = await cargarModelo();
  const W = img.naturalWidth || img.width;
  const H = img.naturalHeight || img.height;

  // 1. Foto reducida a 320 × 320 y preparada como la espera el modelo
  const peque = document.createElement("canvas");
  peque.width = peque.height = LADO;
  const pc = peque.getContext("2d", { willReadFrequently: true });
  pc.drawImage(img, 0, 0, LADO, LADO);
  const px = pc.getImageData(0, 0, LADO, LADO).data;
  const media = [0.485, 0.456, 0.406];
  const desv = [0.229, 0.224, 0.225];
  const entrada = new Float32Array(3 * LADO * LADO);
  for (let i = 0; i < LADO * LADO; i++) {
    for (let c = 0; c < 3; c++) entrada[c * LADO * LADO + i] = (px[i * 4 + c] / 255 - media[c]) / desv[c];
  }

  // 2. El modelo dice, para cada punto, cuánto pertenece al protagonista (de 0 a 1)
  const salida = await sesion.run({ [sesion.inputNames[0]]: new ort.Tensor("float32", entrada, [1, 3, LADO, LADO]) });
  const m = salida[sesion.outputNames[0]].data;
  let min = Infinity, max = -Infinity;
  for (const v of m) { if (v < min) min = v; if (v > max) max = v; }
  const rango = max - min || 1;

  // 3. Máscara (blanco = protagonista) y rectángulo que lo contiene
  const mascara = pc.createImageData(LADO, LADO);
  let x0 = LADO, y0 = LADO, x1 = -1, y1 = -1;
  for (let i = 0; i < LADO * LADO; i++) {
    const v = (m[i] - min) / rango;
    mascara.data[i * 4 + 3] = Math.round(v * 255);
    if (v > 0.5) {
      const x = i % LADO, y = (i / LADO) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
  }
  pc.putImageData(mascara, 0, 0);

  // 4. Foto a tamaño real: se deja solo el protagonista y el resto pasa a blanco
  const recorte = document.createElement("canvas");
  recorte.width = W;
  recorte.height = H;
  const rc = recorte.getContext("2d");
  rc.drawImage(img, 0, 0, W, H);
  rc.globalCompositeOperation = "destination-in";
  rc.drawImage(peque, 0, 0, W, H);
  rc.globalCompositeOperation = "destination-over";
  rc.fillStyle = "#fff";
  rc.fillRect(0, 0, W, H);
  rc.globalCompositeOperation = "source-over";

  const caja = x1 < 0
    ? { x: 0, y: 0, ancho: W, alto: H } // no ha encontrado nada: toda la foto
    : { x: (x0 / LADO) * W, y: (y0 / LADO) * H, ancho: ((x1 - x0 + 1) / LADO) * W, alto: ((y1 - y0 + 1) / LADO) * H };
  return { imagen: recorte, caja, mascara: peque };
}

// Encuadre para que el protagonista quepa entero en la forma, centrado y con un poco de aire
export function encuadreDeCaja(caja, img, p, zoomMin, zoomMax) {
  const W = img.width, H = img.height;
  const w = 1, h = 1 / p; // tamaño de la forma, en proporción
  const aire = 1.15;
  const escala = Math.min(w / (caja.ancho * aire), h / (caja.alto * aire));
  const cubrir = Math.max(w / W, h / H);
  const zoom = Math.min(zoomMax, Math.max(zoomMin, escala / cubrir));
  const e = cubrir * zoom;
  const cx = caja.x + caja.ancho / 2;
  const cy = caja.y + caja.alto / 2;
  return {
    zoom,
    x: (w / 2 - cx * e - (w - W * e) / 2) / w,
    y: (h / 2 - cy * e - (h - H * e) / 2) / h,
  };
}
