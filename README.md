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
| `src/componentes/` | Piezas que se repiten: tarjeta, precio, galería, escena que se enciende, pie de página, logo |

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

- **Quitar la oferta:** cambia `activa: true` por `activa: false`.
- **Cambiar un precio:** cambia `precio: 34.9` (con punto, no con coma).
- **Cable y plazo:** sustituye `[CABLE Y ENCHUFE]` y `[PLAZO]`.
- **Fotos reales:** copia la foto en `public/fotos/` y añádela a la lámpara, por ejemplo:
  ```js
  fotos: { encendida: "/fotos/lamas.jpg", apagada: "/fotos/lamas-apagada.jpg", detalle: "/fotos/lamas-detalle.jpg", ambiente: "/fotos/lamas-ambiente.jpg" },
  ```
  Mientras falte una, la web la imita o deja un hueco. Las fotos actuales son provisionales y de poca calidad: sustitúyelas por las originales con el mismo nombre.
- **Nueva lámpara:** copia uno de los bloques `{ id: ..., }` de la lista `lamparas` y cambia sus datos. Aparece sola en la portada y tiene su propia ficha en `/lampara/su-id`.
- **Vídeo de la portada:** pon el archivo en `public/video/portada.mp4` y escribe `videoPortada: "/video/portada.mp4"`.

## Publicarla gratis en Cloudflare Pages

1. Sube la carpeta a un repositorio nuevo de GitHub (sin `node_modules`; el archivo `.gitignore` ya lo evita).
2. Entra en https://dash.cloudflare.com, crea una cuenta y ve a **Workers & Pages → Crear → Pages → Conectar con Git**.
3. Elige el repositorio y pon:
   - Framework: **React (Vite)**
   - Comando de compilación: `npm run build`
   - Carpeta de salida: `dist`
4. Pulsa **Guardar e implementar**. En un par de minutos tendrás una dirección tipo `los3deseos.pages.dev`.

A partir de ahí, cada vez que subas cambios a GitHub, la web se actualiza sola.
