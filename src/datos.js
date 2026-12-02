// ─────────────────────────────────────────────────────────────
//  DATOS DE LA TIENDA
//  Todo lo que se cambia a menudo está aquí: precios, enlaces
//  de Etsy y textos. El resto de archivos solo lo lee.
// ─────────────────────────────────────────────────────────────

export const tienda = {
  nombre: "Los 3Deseos",
  ciudad: "Málaga",
  correo: "impresiones.los3deseos@gmail.com",
  etsy: "https://www.etsy.com/shop/Los3Deseos",
  instagram: { usuario: "@los3deseos_", enlace: "https://www.instagram.com/los3deseos_/" },
  plazo: "3-5 días",
  envio: "Envío gratis a la península",
};

// Cada modelo de litofanía.
// - precio: número (por ejemplo 29.9) o null mientras no esté decidido.
// - etsy: el número del anuncio de Etsy (lo que va después de /listing/ en el enlace)
//   o null: entonces el botón lleva a la tienda de Etsy entera.
// - forma: el dibujo y la vista del probador (luna, cuadro, cilindro o corazon).
export const modelos = [
  {
    id: "luna",
    nombre: "Luna",
    forma: "luna",
    precio: null,
    etsy: null,
    texto: "Una lámpara con forma de luna llena que, al encenderse, deja ver tu foto entre los cráteres.",
  },
  {
    id: "cuadro",
    nombre: "Cuadro con luz",
    forma: "cuadro",
    precio: null,
    etsy: null,
    texto: "Tu foto en un marco con luz para la mesita o la estantería. Apagado parece un relieve blanco; al encenderlo aparece la foto con todos sus detalles.",
  },
  {
    id: "cilindro",
    nombre: "Lámpara cilíndrica",
    forma: "cilindro",
    precio: null,
    etsy: null,
    texto: "La foto rodea una lámpara redonda que se ilumina por dentro. Queda preciosa en la mesita de noche o el salón.",
  },
  {
    id: "corazon",
    nombre: "Formas especiales",
    forma: "corazon",
    precio: null,
    etsy: null,
    texto: "Corazón, círculo y otras formas para regalar en San Valentín, aniversarios, el Día de la Madre o el nacimiento de un bebé.",
  },
];

// ─── Utilidades (no hace falta tocarlas) ─────────────────────

const formato = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
export const euros = (cantidad) => formato.format(cantidad);
export const enlaceEtsy = (modelo) => (modelo.etsy ? `https://www.etsy.com/es/listing/${modelo.etsy}` : tienda.etsy);
