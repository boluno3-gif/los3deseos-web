// Convierte una foto en el aspecto de una litofanía, dibujándola en un <canvas>.
// Una litofanía es una lámina de plástico blanco más gruesa donde la foto es oscura:
// - apagada se ve blanca, como un relieve;
// - encendida, la luz pasa menos por lo grueso y aparece la foto en tonos cálidos.
// Todo ocurre en el navegador: la foto no se envía a ningún sitio.

const LADO = 520; // tamaño del dibujo en píxeles (el lado más largo)

// Proporción de cada forma (ancho / alto)
// En el cuadro y el cilindro, "orientacion" elige horizontal o vertical; si no se indica, sigue a la foto
export function proporcion(forma, img, orientacion) {
  if (forma === "cuadro") {
    const horizontal = orientacion ? orientacion === "horizontal" : img.width >= img.height;
    return horizontal ? 4 / 3 : 3 / 4;
  }
  if (forma === "cilindro") {
    const horizontal = orientacion ? orientacion === "horizontal" : img.width >= img.height;
    return horizontal ? 3 / 2 : 4 / 5;
  }
  return 1; // corazón y luna
}

function contorno(ctx, forma, w, h) {
  ctx.beginPath();
  if (forma === "corazon") {
    const s = w;
    ctx.moveTo(s / 2, s * 0.93);
    ctx.bezierCurveTo(s * 0.12, s * 0.66, -s * 0.02, s * 0.34, s * 0.2, s * 0.14);
    ctx.bezierCurveTo(s * 0.34, s * 0.02, s * 0.47, s * 0.08, s / 2, s * 0.22);
    ctx.bezierCurveTo(s * 0.53, s * 0.08, s * 0.66, s * 0.02, s * 0.8, s * 0.14);
    ctx.bezierCurveTo(s * 1.02, s * 0.34, s * 0.88, s * 0.66, s / 2, s * 0.93);
  } else if (forma === "luna") {
    ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
  } else {
    const r = forma === "cilindro" ? 6 : 10;
    ctx.roundRect(0, 0, w, h, r);
  }
}

// Cráteres de la luna: siempre los mismos, para que no cambien al encender o apagar
const crateres = (() => {
  let semilla = 7;
  const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: 34 }, () => ({ x: azar(), y: azar(), r: 0.02 + azar() ** 2 * 0.11, o: 0.05 + azar() * 0.1 }));
})();

// "encuadre": cómo se coloca la foto dentro de la forma.
//   zoom 1 = la foto justo llena la forma; más de 1 = más grande; menos de 1 = más pequeña (queda borde liso).
//   x, y = cuánto se ha movido, en proporción al ancho y alto de la forma (0 = centrada).
//   plano = true: sin la sombra de la curva ni el contorno (para envolver el cilindro en 3D)
export function dibujarLitofania(canvas, img, forma, encendida, orientacion, encuadre = {}, plano = false) {
  const { zoom = 1, x: mx = 0, y: my = 0 } = encuadre;
  const p = proporcion(forma, img, orientacion);
  const w = Math.round(p >= 1 ? LADO : LADO * p);
  const h = Math.round(p >= 1 ? LADO / p : LADO);
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  // Foto recortada para llenar la forma (como "cover"), con el tamaño y la posición elegidos.
  // Lo que queda sin foto es blanco: en la litofanía es la parte fina, que deja pasar toda la luz.
  const escala = Math.max(w / img.width, h / img.height) * zoom;
  const dw = img.width * escala;
  const dh = img.height * escala;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, (w - dw) / 2 + mx * w, (h - dh) / 2 + my * h, dw, dh);

  const datos = ctx.getImageData(0, 0, w, h);
  const px = datos.data;

  // Luminosidad de cada punto, con un poco más de contraste
  const luz = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const l = (0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]) / 255;
    luz[i] = Math.min(1, Math.max(0, (l - 0.5) * 1.18 + 0.5));
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      // El cilindro se ve más oscuro hacia los lados, por la curva
      const curva = forma === "cilindro" && !plano ? 0.55 + 0.45 * Math.sin((Math.PI * (x + 0.5)) / w) : 1;
      let r, g, b;
      if (encendida) {
        const t = luz[i] ** 1.1;
        r = 42 + (255 - 42) * t;
        g = 18 + (238 - 18) * t;
        b = 6 + (200 - 6) * t;
      } else {
        // Relieve: la parte gruesa (zonas oscuras de la foto) hace sombra y brillo en sus bordes
        const grosor = (xx, yy) => 1 - luz[Math.min(h - 1, Math.max(0, yy)) * w + Math.min(w - 1, Math.max(0, xx))];
        const relieve = (grosor(x - 1, y - 1) - grosor(x + 1, y + 1)) * 1.9;
        const tono = Math.min(1.04, Math.max(0.72, 0.9 + relieve - (1 - luz[i]) * 0.06));
        r = 238 * tono;
        g = 233 * tono;
        b = 224 * tono;
      }
      px[i * 4] = r * curva;
      px[i * 4 + 1] = g * curva;
      px[i * 4 + 2] = b * curva;
      px[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(datos, 0, 0);

  if (forma === "luna") {
    // Cráteres y borde más oscuro, como una luna llena
    ctx.globalCompositeOperation = "multiply";
    for (const c of crateres) {
      const g = ctx.createRadialGradient(c.x * w, c.y * h, 0, c.x * w, c.y * h, c.r * w);
      // Color opaco mezclado con blanco: al multiplicar, el blanco no oscurece nada
      const tono = (o) => `rgb(${255 - 135 * o}, ${255 - 155 * o}, ${255 - 175 * o})`;
      g.addColorStop(0, tono(c.o));
      g.addColorStop(0.75, tono(c.o * 0.6));
      g.addColorStop(1, tono(0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }
    const borde = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    borde.addColorStop(0, "rgba(255,255,255,1)");
    borde.addColorStop(0.6, "rgba(255,255,255,1)");
    borde.addColorStop(1, "rgba(150,120,95,1)");
    ctx.fillStyle = borde;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  }

  if (plano) return;

  // Recorta la forma
  ctx.globalCompositeOperation = "destination-in";
  contorno(ctx, forma, w, h);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
}

// Cilindro en 3D: la litofanía ("textura", dibujada en plano) envuelve la parte de delante
// del cilindro (media vuelta). La parte de atrás lleva "trasera" (otra foto del mismo tamaño)
// o, si no hay, queda lisa. "giro" es el ángulo en radianes.
export function dibujarCilindro(canvas, textura, giro, encendida, trasera = null) {
  const Tw = textura.width, Th = textura.height;
  const radio = Tw / Math.PI; // media vuelta del cilindro = el ancho de la foto
  const boca = radio * 0.2; // la boca de arriba se ve como una elipse (se mira un poco desde arriba)
  const s = Math.min(1, LADO / Math.max(2 * radio, Th + 2 * boca));
  const R = radio * s, e = boca * s, alto = Th * s;
  canvas.width = Math.round(2 * R);
  canvas.height = Math.round(alto + 2 * e);
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Interior, visto por la boca de arriba
  ctx.fillStyle = encendida ? "#f0c98f" : "#b9b0a2";
  ctx.beginPath();
  ctx.ellipse(R, e, R, e, 0, 0, Math.PI * 2);
  ctx.fill();

  const liso = encendida ? "rgb(255,238,200)" : "rgb(212,207,199)";
  for (let X = 0; X < canvas.width; X++) {
    const xr = (X + 0.5 - R) / R;
    if (Math.abs(xr) >= 1) continue;
    const angulo = Math.asin(xr);
    const frente = Math.cos(angulo); // 1 en el centro, 0 en los lados
    const y0 = e + e * frente;
    let a = angulo + giro;
    a = (((a + Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    if (Math.abs(a) <= Math.PI / 2) {
      const u = Math.min(Tw - 1, Math.floor((a / Math.PI + 0.5) * Tw));
      ctx.drawImage(textura, u, 0, 1, Th, X, y0, 1, alto);
    } else if (trasera) {
      const b = a > 0 ? a - Math.PI : a + Math.PI; // ángulo dentro de la mitad de atrás
      const u = Math.min(trasera.width - 1, Math.max(0, Math.floor((b / Math.PI + 0.5) * trasera.width)));
      ctx.drawImage(trasera, u, 0, 1, trasera.height, X, y0, 1, alto);
    } else {
      ctx.fillStyle = liso;
      ctx.fillRect(X, y0, 1, alto);
    }
    // más oscuro hacia los lados, por la curva
    ctx.fillStyle = `rgba(0,0,0,${0.5 * (1 - frente)})`;
    ctx.fillRect(X, y0, 1, alto);
  }

  // Borde de la boca
  ctx.strokeStyle = encendida ? "rgba(255,226,180,.7)" : "rgba(110,100,90,.5)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(R, e, R - 0.75, e - 0.75, 0, 0, Math.PI * 2);
  ctx.stroke();
}
