// Versiones ligeras de cada foto, para que el navegador descargue solo el tamaño que necesita.
// Las crea vite.config.js al arrancar o compilar la web: 1.jpg → 1-300.jpg y 1-600.jpg.
// No hace falta crearlas a mano: basta con poner la foto grande (1140 px de ancho) en public/fotos/.

export const ANCHOS = [300, 600];

export const version = (foto, ancho) => foto.replace(/\.jpg$/, `-${ancho}.jpg`);

// Lista de tamaños disponibles para el atributo srcSet de <img>
export const tamanos = (foto) => [...ANCHOS.map((a) => `${version(foto, a)} ${a}w`), `${foto} 1140w`].join(", ");
