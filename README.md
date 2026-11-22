# Web de Los 3Deseos

Web de lámparas impresas en 3D, hecha con React + Vite.

## Qué hay en cada archivo

| Archivo | Para qué sirve |
|---|---|
| `src/datos.js` | **El único que tocarás a menudo**: precios, oferta, textos, fotos, cable, plazo… |
| `public/fotos/` | Las fotos de las lámparas |
| `src/estilos.css` | Colores, tamaños y diseño |
| `src/paginas/Portada.jsx` | La página de inicio |
| `src/paginas/Ficha.jsx` | La plantilla de las fichas (una sola para todas las lámparas) |
| `src/componentes/` | Piezas que se repiten: tarjeta, precio, galería con la lámpara que se enciende, rueda de fotos de la portada, revista, pie de página, logo |
| `public/.htaccess` | Hace que las fichas funcionen en Hostinger al entrar por enlace directo. No lo borres |

## Abrirla en tu ordenador (la primera vez)

1. Instala **Node.js** (versión LTS) desde https://nodejs.org
2. Descomprime esta carpeta y ábrela en Visual Studio Code: **Archivo → Abrir carpeta**.
3. Abre la terminal de VS Code (**Terminal → Nuevo terminal**) y escribe:
   ```
   npm install
   ```
   Esto descarga React y Vite en la carpeta `node_modules` (solo hace falta una vez).
4. Para ver la web:
   ```
   npm run dev
   ```
   Abre la dirección que aparece (normalmente http://localhost:5173). Cada vez que guardes un archivo, la web se actualiza sola.
   Para pararla: `Ctrl + C` en la terminal.

## Cambios habituales (todos en `src/datos.js`)

- **Oferta:** sale sola entre las fechas `desde` y `hasta` (por ejemplo `"2026-12-01"`) y se quita sola al terminar. Para quitarla antes, cambia `activa: true` por `activa: false`. Pon siempre el mismo descuento en Etsy.
- **Preguntas frecuentes:** están en la lista `preguntas` y salen en todas las fichas. Para añadir una, copia un bloque `{ pregunta: ..., respuesta: ... }`.
- **Navidad:** hasta la fecha `pedirAntesDe` se avisa de que, pidiendo antes, llega antes de Nochebuena. La fecha de entrega de cada ficha se calcula sola con los plazos y los `festivos`.
- **Cambiar un precio:** cambia `precio: 34.9` (con punto, no con coma).
- **Material, luz y cable:** están en `comunes` y valen para todas las lámparas.
- **Plazos y devoluciones:** `fabricacion`, `envio` y `devolucion` (en números de días). Si los cambias en Etsy, cámbialos también aquí: salen en las fichas y en los datos que lee Google.
- **Fotos:** cada lámpara tiene su carpeta en `public/fotos/` (por ejemplo `public/fotos/lamas/`) con las fotos numeradas en el orden de la galería: `1.jpg` es la encendida y `2.jpg` la apagada. Para añadir una, ponla con el siguiente número y sube en 1 la cantidad de su línea `fotos`, por ejemplo de `fotosDe("lamas", 19)` a `fotosDe("lamas", 20)`.
  La animación de la ficha pasa de `2.jpg` a `1.jpg`, así que las dos tienen que estar hechas desde el mismo sitio (como las de Etsy).
  Si cambias una foto por otra con el mismo nombre, no pasa nada: la web le añade una marca que cambia con la foto, así que los navegadores descargan la nueva solos.
  En el catálogo, `cerca` acerca la foto de una lámpara y `bajar` la sube o la baja, para igualar las bases.
- **Nueva lámpara:** copia uno de los bloques `{ id: ..., }` de la lista `lamparas`, cambia sus datos y crea su carpeta de fotos. Aparece sola en la portada y tiene su propia ficha en `/lampara/su-id`.
- **Vídeo de la portada:** está en `public/video/portada.mp4`. Para cambiarlo, sustituye el archivo con el mismo nombre. Para quitarlo, escribe `videoPortada: null`.

## Guardar los cambios en GitHub

El código está en https://github.com/boluno3-gif/los3deseos-web. Los cambios que hagas en tu ordenador no llegan a GitHub hasta que los subes. En VS Code, el icono **Control de código fuente** (barra de la izquierda) muestra cuántos archivos han cambiado: escribe un mensaje que explique el cambio, pulsa **Confirmar** y luego **Sincronizar cambios**.

## Publicarla en Hostinger (los3deseos.com)

Cada vez que quieras publicar cambios:

1. En la terminal escribe:
   ```
   npm run build
   ```
   Se crea la carpeta `dist` con la web lista para internet.
2. Entra en **hPanel → Sitios web → los3deseos.com → Administrador de archivos** y abre `public_html`.
3. Borra lo que haya de la versión anterior (sobre todo la carpeta `assets`) y sube **lo que hay dentro** de `dist`, no la carpeta en sí. Truco: comprime su contenido en un `.zip`, súbelo y usa **Extraer**.

El archivo `.htaccess` viaja dentro de `dist`: si el Administrador de archivos no lo muestra, activa la opción de ver archivos ocultos.
