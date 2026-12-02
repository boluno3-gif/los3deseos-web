// Fotos de ejemplo del probador (están en public/ejemplos/).
// Todas son de dominio público (CC0) en Wikimedia Commons, subidas desde Unsplash:
// se pueden usar para cualquier cosa, también en una tienda, sin citar al autor.
//   pareja  -> commons.wikimedia.org/wiki/File:Happily_ever_after_(Unsplash).jpg
//   familia -> commons.wikimedia.org/wiki/File:Time_together_on_the_couch_(Unsplash).jpg
//   perro   -> commons.wikimedia.org/wiki/File:Earnest_dog_in_the_grass_(Unsplash).jpg
//   bebe    -> commons.wikimedia.org/wiki/File:Baby%27s_feet_(Unsplash).jpg
//   boda    -> commons.wikimedia.org/wiki/File:Windy_wedding_on_a_beach_(Unsplash).jpg
//   padre   -> commons.wikimedia.org/wiki/File:Father_and_Daughter_(Unsplash).jpg
//   gato    -> commons.wikimedia.org/wiki/File:Ginger_long-haired_cat_(Unsplash).jpg
//   amigos  -> commons.wikimedia.org/wiki/File:Good_Old_School_Friends_(Unsplash).jpg
//   cachorro -> commons.wikimedia.org/wiki/File:French_Bulldog_Puppy_(Unsplash).jpg
//   recien-nacido -> commons.wikimedia.org/wiki/File:Sleeping_baby_(Unsplash).jpg
//   nina-perro -> commons.wikimedia.org/wiki/File:Thornbury_toddler_and_dog_(Unsplash).jpg
//
// Salen todas en la portada y en las miniaturas del probador, en este orden.
// En el cilindro de ejemplo, la foto de atrás es la siguiente de la lista.

export const ejemplos = [
  { id: "pareja", nombre: "Pareja", src: "/ejemplos/pareja.jpg" },
  { id: "padre", nombre: "Padre e hija", src: "/ejemplos/padre.jpg" },
  { id: "perro", nombre: "Mascota", src: "/ejemplos/perro.jpg" },
  { id: "familia", nombre: "Familia", src: "/ejemplos/familia.jpg" },
  { id: "boda", nombre: "Boda", src: "/ejemplos/boda.jpg" },
  { id: "gato", nombre: "Gato", src: "/ejemplos/gato.jpg" },
  { id: "amigos", nombre: "Amigos", src: "/ejemplos/amigos.jpg" },
  { id: "recien-nacido", nombre: "Recién nacido", src: "/ejemplos/recien-nacido.jpg" },
  { id: "cachorro", nombre: "Cachorro", src: "/ejemplos/cachorro.jpg" },
  { id: "nina-perro", nombre: "Niña y perro", src: "/ejemplos/nina-perro.jpg" },
  { id: "bebe", nombre: "Bebé", src: "/ejemplos/bebe.jpg" },
];

// Carga una foto y la guarda para no volver a descargarla
const cargadas = new Map();
export function cargarImagen(src) {
  if (!cargadas.has(src)) {
    cargadas.set(
      src,
      new Promise((resolver, fallar) => {
        const img = new Image();
        img.onload = () => resolver(img);
        img.onerror = fallar;
        img.src = src;
      })
    );
  }
  return cargadas.get(src);
}
