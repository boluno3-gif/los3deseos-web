// Versiones ligeras de cada foto, para que el navegador descargue solo el tamaño que necesita.
// Las crea vite.config.js al arrancar o compilar la web: 1.jpg → 1-300.jpg y 1-600.jpg.
// No hace falta crearlas a mano: basta con poner la foto grande (1140 px de ancho) en public/fotos/.
//
// Marca de cada foto: vite.config.js calcula un código a partir del contenido de cada foto y
// aquí se añade a su dirección (/fotos/lamas/1.jpg?v=3f9a2c1b). Si cambias una foto, cambia su
// código y el navegador descarga la nueva en vez de enseñar la copia antigua que tenía guardada.

export const ANCHOS = [300, 600];

const huellas = typeof __HUELLAS_FOTOS__ === "undefined" ? {} : __HUELLAS_FOTOS__;
const sinMarca = (foto) => foto.split("?")[0];
const marcar = (direccion, foto) => (huellas[foto] ? `${direccion}?v=${huellas[foto]}` : direccion);

// Dirección de la foto con su marca
export const conMarca = (foto) => marcar(sinMarca(foto), sinMarca(foto));

// Versión ligera de una foto (lleva la misma marca que la foto grande, de la que se crea)
export const version = (foto, ancho) => marcar(sinMarca(foto).replace(/\.jpg$/, `-${ancho}.jpg`), sinMarca(foto));

// Lista de tamaños disponibles para el atributo srcSet de <img>
export const tamanos = (foto) => [...ANCHOS.map((a) => `${version(foto, a)} ${a}w`), `${conMarca(foto)} 1140w`].join(", ");
