import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { paginas, cabecera } from "./src/seo.js";
import { tienda } from "./src/datos.js";
import { ANCHOS, version } from "./src/fotos.js";

// Fotos ligeras: al arrancar o compilar, cada foto de public/fotos/ que no tenga todavía
// sus versiones pequeñas (1-300.jpg, 1-600.jpg) las recibe. Solo se crean las que faltan.
function fotosLigeras() {
  return {
    name: "fotos-ligeras",
    async buildStart() {
      let sharp;
      try { sharp = (await import("sharp")).default; } catch { return; } // sin sharp, se usan las ya creadas
      const carpeta = path.resolve("public/fotos");
      const fotos = fs.readdirSync(carpeta, { recursive: true })
        .map((f) => path.join(carpeta, f))
        .filter((f) => f.endsWith(".jpg") && !/-\d+\.jpg$/.test(f));
      let creadas = 0;
      for (const foto of fotos) {
        for (const ancho of ANCHOS) {
          const destino = version(foto, ancho);
          if (fs.existsSync(destino) && fs.statSync(destino).mtimeMs >= fs.statSync(foto).mtimeMs) continue;
          await sharp(foto).resize({ width: ancho }).jpeg({ quality: 78, mozjpeg: true }).toFile(destino);
          creadas++;
        }
      }
      if (creadas) console.log(`Fotos ligeras: ${creadas} versiones nuevas creadas`);
    },
  };
}

// SEO: al compilar, cada página (portada y una por lámpara) recibe en su <head>
// su propio título, descripción, vista previa para redes y datos de producto.
// También se crean sitemap.xml y robots.txt. Todo sale de src/seo.js y src/datos.js.
const MARCA = /<!-- seo -->[\s\S]*?<!-- \/seo -->/;
const bloque = (pagina) => `<!-- seo -->\n    ${cabecera(pagina)}\n    <!-- /seo -->`;

function seo() {
  let config;
  return {
    name: "seo-de-cada-pagina",
    configResolved(c) { config = c; },
    transformIndexHtml: (html) => html.replace(MARCA, bloque(paginas()[0])),
    closeBundle() {
      if (config.command !== "build") return;
      const salida = path.resolve(config.root, config.build.outDir);
      const portada = fs.readFileSync(path.join(salida, "index.html"), "utf8");
      const todas = paginas();

      // Una copia de la web por lámpara, con su cabecera: /lampara/aurora/index.html
      for (const pagina of todas.slice(1)) {
        const carpeta = path.join(salida, pagina.ruta);
        fs.mkdirSync(carpeta, { recursive: true });
        fs.writeFileSync(path.join(carpeta, "index.html"), portada.replace(MARCA, bloque(pagina)));
      }

      const hoy = new Date().toISOString().slice(0, 10);
      const urls = todas.map((p) => `  <url><loc>${tienda.web}${p.ruta}</loc><lastmod>${hoy}</lastmod></url>`).join("\n");
      fs.writeFileSync(path.join(salida, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
      fs.writeFileSync(path.join(salida, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${tienda.web}/sitemap.xml\n`);
    },
  };
}

export default defineConfig({
  plugins: [react(), seo(), fotosLigeras()],
});
