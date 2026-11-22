// ─────────────────────────────────────────────────────────────
//  DATOS DE LA TIENDA
//  Todo lo que se cambia a menudo está aquí: precios, oferta,
//  textos y fotos. El resto de archivos solo lo lee.
// ─────────────────────────────────────────────────────────────

import { conMarca } from "./fotos.js";

export const tienda = {
  nombre: "Los 3Deseos",
  web: "https://los3deseos.com",
  ciudad: "Málaga",
  correo: "impresiones.los3deseos@gmail.com",
  etsy: "https://www.etsy.com/shop/Los3Deseos",
  instagram: { usuario: "@los3deseos_", enlace: "https://www.instagram.com/los3deseos_/" },

  // Oferta: sale en toda la web del día "desde" al día "hasta" (incluidos); fuera de esas fechas no sale.
  // Para quitarla antes, cambia "activa" a false. Pon el mismo descuento en Etsy.
  oferta: { activa: true, porcentaje: 20, nombre: "Black Friday", desde: "2026-11-23", hasta: "2026-12-01" },

  // Navidad: hasta ese día (incluido) se avisa de que, pidiendo antes, llega antes de Nochebuena
  navidad: { pedirAntesDe: "2026-12-10" },

  // Festivos en toda España (ni se fabrica ni hay reparto): para calcular la fecha de entrega
  festivos: ["2026-12-08", "2026-12-25", "2027-01-01", "2027-01-06"],

  // Datos iguales para todas las lámparas
  comunes: {
    material: "PLA",
    luz: "LED regulable en 3 tonos: cálida (3000 K), neutra (4000 K) o fría (6400 K)",
    cable: "Cable USB de 5 V con adaptador de enchufe incluido: a la pared o a cualquier puerto USB",
  },

  // Plazos y devoluciones (igual que en Etsy). Se usan en las fichas y en los datos para Google.
  fabricacion: { min: 3, max: 5 },           // días laborables desde que se pide
  envio: { gratis: true, min: 2, max: 4 },   // días laborables con Correos, en España
  devolucion: { dias: 30, pagaCliente: true }, // el cliente paga el envío de la devolución

  // Vídeo de fondo de la portada: pon el archivo en public/video/ y escribe "/video/portada.mp4"
  videoPortada: "/video/portada.mp4",

  // Secciones de la portada que aún no se muestran
  mostrarEncargos: false,
  resenas: [
    // { texto: "Reseña real de Etsy", nombre: "Nombre", lampara: "Lamas" },
  ],
};

// Preguntas frecuentes: salen en todas las fichas, en este orden
export const preguntas = [
  {
    pregunta: "¿Cómo se enciende y se cambia el tono de luz?",
    respuesta: "Con el mando que lleva el cable: la enciendes y la apagas, eliges luz cálida, neutra o fría y subes o bajas la intensidad.",
  },
  {
    pregunta: "¿Viene con enchufe?",
    respuesta: "Sí. Lleva cable USB de 5 V y adaptador de enchufe, así que puedes conectarla a la pared o a cualquier puerto USB, como el del ordenador.",
  },
  {
    pregunta: "¿Se calienta?",
    respuesta: "No. La luz es LED de bajo consumo, que apenas da calor, así que la lámpara no se calienta aunque esté encendida muchas horas.",
  },
  {
    pregunta: "¿Puedo dejarla encendida toda la noche?",
    respuesta: "Sí. Gasta muy poco y no se calienta, así que sirve como luz de compañía en la mesita de noche.",
  },
  {
    pregunta: "¿Es frágil?",
    respuesta: "Está impresa en PLA, un material rígido y resistente para el uso diario. Como cualquier pieza de decoración, mejor que no se caiga al suelo. Te llega revisada y bien embalada.",
  },
  {
    pregunta: "¿Cómo se limpia?",
    respuesta: "Con un paño seco o un plumero. Sin agua ni productos de limpieza, para no dañar el acabado.",
  },
  {
    pregunta: "¿Puedo enviarla como regalo?",
    respuesta: "Sí. Al comprar en Etsy, pon la dirección de la persona a la que se la regalas y marca la opción de regalo.",
  },
  {
    pregunta: "¿Y si no me convence?",
    respuesta: `Tienes ${tienda.devolucion.dias} días para devolverla${tienda.devolucion.pagaCliente ? " (el envío de vuelta corre de tu cuenta)" : ""}. Escríbenos por Etsy y te decimos cómo hacerlo.`,
  },
];

// Cada lámpara. Fotos: cada lámpara tiene su carpeta en public/fotos/ con las fotos
// numeradas en el orden de la galería: 1.jpg es la encendida y 2.jpg la apagada.
// Para añadir una foto, ponla con el siguiente número y sube "cantidad" en 1.
// La animación de la ficha pasa de 2.jpg (apagada) a 1.jpg (encendida), así que deben estar
// hechas desde el mismo sitio. Si no lo están, "ajustadas": la carpeta tiene además
// escena-encendida.jpg y escena-apagada.jpg, una pareja hecha desde el mismo sitio.
// En el catálogo (opcionales): "cerca" es el zoom de su foto (si no se pone, 1.4) y "bajar" la
// mueve hacia abajo, en % de la tarjeta (negativo, hacia arriba), para igualar la altura de las bases.
const fotosDe = (carpeta, cantidad, ajustadas = false) => {
  const foto = (nombre) => conMarca(`/fotos/${carpeta}/${nombre}.jpg`); // con su marca, ver fotos.js
  const lista = Array.from({ length: cantidad }, (_, i) => foto(i + 1));
  const escena = ajustadas
    ? { encendida: foto("escena-encendida"), apagada: foto("escena-apagada") }
    : { encendida: lista[0], apagada: lista[1] };
  return { encendida: lista[0], apagada: lista[1], galeria: lista, escena };
};

export const lamparas = [
  {
    id: "arbol-de-navidad",
    nombre: "Árbol de Navidad",
    precio: 34.9,
    medidas: "12 × 27,5 × 12 cm",
    etsy: "4615962377",
    distintivo: "Navidad",
    escena: {
      apagada: "Un árbol en espiral con su estrella en la punta.",
      encendida: "Encendido, ilumina la Navidad con una luz cálida.",
    },
    descripcion:
      "Una lámpara con forma de árbol de Navidad en espiral, rematada con una estrella. Apagada decora como un adorno más, y encendida da una luz cálida y suave. Perfecta para el salón, la entrada o como regalo.",
    fotos: fotosDe("arbol", 17),
  },
  {
    id: "aurora",
    nombre: "Aurora",
    precio: 49.9,
    medidas: "17 × 18,8 × 17 cm",
    etsy: "4622716539",
    escena: {
      apagada: "Cientos de finas estrías que giran y se ondulan alrededor de una silueta redondeada.",
      encendida: "La luz atraviesa las ondas y crea un brillo suave, como una aurora.",
    },
    descripcion:
      "Una lámpara de mesa de formas orgánicas, recorrida por finas estrías que se ondulan de arriba abajo. Apagada parece una escultura, y encendida la luz atraviesa las ondas y crea un brillo suave y envolvente. Más grande que nuestras minis: queda bien en el salón, una consola o la mesita de noche.",
    fotos: fotosDe("aurora", 12),
  },
  {
    id: "lamas",
    nombre: "Lamas",
    precio: 44.9,
    medidas: "11 × 22 × 11 cm",
    etsy: "4618371309",
    escena: {
      apagada: "Lamas onduladas que se levantan capa a capa sobre una base acanalada.",
      encendida: "La luz se cuela entre las lamas y dibuja sombras suaves.",
    },
    descripcion:
      "Una lámpara de mesa de lamas onduladas sobre una base acanalada. Apagada parece una escultura, y encendida la luz se cuela entre las lamas y dibuja sombras suaves. Queda bien en la mesita de noche, una estantería o el salón.",
    fotos: fotosDe("lamas", 19),
    bajar: 5,
  },
  {
    id: "ola-doble",
    nombre: "Ola Doble",
    precio: 44.9,
    medidas: "11 × 22 × 11 cm",
    etsy: "4622715284",
    escena: {
      apagada: "Decenas de lamas que se ondulan en doble ola de arriba abajo.",
      encendida: "La luz se filtra entre las lamas y dibuja una trama cálida y suave.",
    },
    descripcion:
      "Una lámpara de mesa en forma de columna, con decenas de lamas blancas que se ondulan en doble ola y cambian de aspecto desde cada ángulo. Apagada parece una escultura, y encendida la luz se filtra entre las lamas y dibuja una trama cálida y suave. Alta y esbelta, queda bien en el salón, una consola, el escritorio o la mesita de noche.",
    fotos: fotosDe("ola-doble", 14),
    cerca: 1.55,
  },
  {
    id: "seda",
    nombre: "Seda",
    precio: 39.9,
    medidas: "15 × 22 × 15 cm",
    etsy: "4622739074",
    escena: {
      apagada: "Una silueta suave que se retuerce de abajo arriba, con estrías finas como la seda.",
      encendida: "Brilla entera con una luz uniforme que crea un ambiente sereno.",
    },
    descripcion:
      "Una lámpara de mesa de líneas suaves que gira sobre sí misma, con un acabado de estrías finas que recuerda a la seda, sobre una base redonda en tono madera. Apagada luce como una pieza de decoración, y encendida reparte una luz uniforme y cálida. Queda bien en el salón, el escritorio, una estantería o la mesita de noche.",
    fotos: fotosDe("seda", 12),
    bajar: 3.3,
  },
  {
    id: "opalo-mini",
    nombre: "Ópalo Mini",
    precio: 34.9,
    medidas: "13,5 × 21 × 13,5 cm",
    etsy: "4616261694",
    escena: {
      apagada: "Una forma ondulada que gira sobre sí misma.",
      encendida: "Brilla entera, como una piedra de ópalo con luz dentro.",
    },
    descripcion:
      "Una lámpara de mesa con forma ondulada y retorcida. Apagada luce como una pieza de decoración, y encendida brilla entera con una luz cálida y suave. Queda bien en la mesita de noche, una estantería o el salón.",
    fotos: fotosDe("opalo", 15),
    cerca: 1.55,
    bajar: -1,
  },
  {
    id: "marea-mini",
    nombre: "Marea Mini",
    precio: 34.9,
    medidas: "13,2 × 19,6 × 13,2 cm",
    etsy: "4615974607",
    escena: {
      apagada: "Una espiral trenzada que se levanta capa a capa.",
      encendida: "La trama deja pasar una luz suave que llena la habitación.",
    },
    descripcion:
      "Una lámpara de mesa con forma de espiral trenzada. Apagada luce como una pieza de decoración, y encendida la trama reparte una luz cálida y suave. Queda bien en la mesita de noche, una estantería o el salón.",
    fotos: fotosDe("marea", 13),
    cerca: 1.55,
  },
];

// ─── Utilidades (no hace falta tocarlas) ─────────────────────

const formato = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
export const euros = (cantidad) => formato.format(cantidad);

// Precio con descuento, redondeado hacia abajo al céntimo, igual que Etsy
export const conDescuento = (precio) =>
  Math.floor((Math.round(precio * 100) * (100 - tienda.oferta.porcentaje)) / 100) / 100;

// Fechas: "2026-12-01" (como se escriben arriba) ↔ fecha del calendario de quien visita la web
const dia = (fecha) => fecha.toLocaleDateString("sv-SE"); // da "2026-12-01"
const hoy = () => dia(new Date());
export const fechaBonita = (texto) =>
  new Date(`${texto}T12:00`).toLocaleDateString("es-ES", { day: "numeric", month: "long" }); // "1 de diciembre"

export const ofertaVigente = () => tienda.oferta.activa && tienda.oferta.desde <= hoy() && hoy() <= tienda.oferta.hasta;
export const avisoNavidad = () => hoy() <= tienda.navidad.pedirAntesDe;

// Entrega estimada si se pide hoy: fabricación + envío, contando solo días laborables
function enDiasLaborables(dias) {
  const fecha = new Date();
  while (dias > 0) {
    fecha.setDate(fecha.getDate() + 1);
    const finDeSemana = fecha.getDay() === 0 || fecha.getDay() === 6;
    if (!finDeSemana && !tienda.festivos.includes(dia(fecha))) dias--;
  }
  return fechaBonita(dia(fecha));
}
export const entregaEstimada = () => {
  const { fabricacion, envio } = tienda;
  return { desde: enDiasLaborables(fabricacion.min + envio.min), hasta: enDiasLaborables(fabricacion.max + envio.max) };
};

export const enlaceEtsy = (lampara) => `https://www.etsy.com/es/listing/${lampara.etsy}`;
export const enlaceFicha = (lampara) => `/lampara/${lampara.id}`;
