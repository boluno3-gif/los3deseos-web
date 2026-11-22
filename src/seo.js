// ─────────────────────────────────────────────────────────────
//  SEO: lo que leen Google y las redes sociales de cada página
//  Todo sale de datos.js. Lo usan la web (título de la pestaña)
//  y la compilación (vite.config.js), que escribe en cada página
//  su título, descripción, vista previa y datos de producto.
// ─────────────────────────────────────────────────────────────

import { tienda, lamparas, conDescuento, enlaceFicha, ofertaVigente } from "./datos.js";

const absoluta = (ruta) => tienda.web + ruta;
const dias = ({ min, max }) => ({ "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "DAY" });
const precioActual = (lampara) => (ofertaVigente() ? conDescuento(lampara.precio) : lampara.precio);

// Recorta un texto a unos 155 caracteres (lo que Google suele mostrar):
// frases completas mientras quepan y, si así queda muy corto, cortando sin partir palabras
function resumir(texto, maximo = 155) {
  if (texto.length <= maximo) return texto;
  let resumen = "";
  for (const frase of texto.match(/[^.]+\./g) ?? []) {
    if ((resumen + frase).length > maximo) break;
    resumen += frase;
  }
  if (resumen.length >= 100) return resumen.trim();
  return texto.slice(0, texto.lastIndexOf(" ", maximo - 1)).replace(/[,;:.]$/, "") + "…";
}

const organizacion = {
  "@type": "Organization",
  "@id": absoluta("/#empresa"),
  name: tienda.nombre,
  url: absoluta("/"),
  email: tienda.correo,
  address: { "@type": "PostalAddress", addressLocality: tienda.ciudad, addressCountry: "ES" },
  sameAs: [tienda.etsy, tienda.instagram.enlace],
};

export function seoPortada() {
  return {
    ruta: "/",
    titulo: `${tienda.nombre} · Lámparas impresas en 3D en ${tienda.ciudad}`,
    descripcion: `Lámparas de mesa de diseño impresas en 3D por encargo en ${tienda.ciudad}. Luz LED regulable en tres tonos: cálida, neutra o fría. Envío gratis.`,
    imagen: absoluta(lamparas[0].fotos.encendida),
    tipo: "website",
    datos: {
      "@context": "https://schema.org",
      "@graph": [
        organizacion,
        { "@type": "WebSite", name: tienda.nombre, url: absoluta("/"), inLanguage: "es", publisher: { "@id": organizacion["@id"] } },
        {
          "@type": "ItemList",
          name: "Lámparas",
          itemListElement: lamparas.map((l, i) => ({ "@type": "ListItem", position: i + 1, url: absoluta(enlaceFicha(l)), name: `Lámpara ${l.nombre}` })),
        },
      ],
    },
  };
}

export function seoFicha(lampara) {
  const url = absoluta(enlaceFicha(lampara));
  const fotos = (lampara.fotos.galeria ?? [lampara.fotos.encendida]).map(absoluta);
  return {
    ruta: enlaceFicha(lampara),
    titulo: `Lámpara ${lampara.nombre} · Lámpara de mesa impresa en 3D · ${tienda.nombre}`,
    descripcion: resumir(`Lámpara ${lampara.nombre}, hecha por encargo en ${tienda.ciudad}. ${lampara.descripcion}`),
    imagen: fotos[0],
    tipo: "product",
    datos: {
      "@context": "https://schema.org",
      "@type": "Product",
      name: `Lámpara ${lampara.nombre}`,
      description: lampara.descripcion,
      image: fotos,
      sku: lampara.id,
      material: tienda.comunes.material,
      brand: { "@type": "Brand", name: tienda.nombre },
      manufacturer: { "@id": organizacion["@id"] },
      offers: {
        "@type": "Offer",
        url,
        price: precioActual(lampara).toFixed(2),
        priceCurrency: "EUR",
        ...(ofertaVigente() && { priceValidUntil: tienda.oferta.hasta }), // el precio rebajado vale hasta ese día
        availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        seller: organizacion,
        shippingDetails: {
          "@type": "OfferShippingDetails",
          ...(tienda.envio.gratis && { shippingRate: { "@type": "MonetaryAmount", value: 0, currency: "EUR" } }),
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "ES" },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: dias(tienda.fabricacion),
            transitTime: dias(tienda.envio),
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "ES",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: tienda.devolucion.dias,
          returnMethod: "https://schema.org/ReturnByMail",
          returnFees: tienda.devolucion.pagaCliente ? "https://schema.org/ReturnShippingFees" : "https://schema.org/FreeReturn",
        },
      },
    },
  };
}

export const paginas = () => [seoPortada(), ...lamparas.map(seoFicha)];

// Texto de la etiqueta <head> de una página (lo escribe la compilación)
export function cabecera(p) {
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const url = absoluta(p.ruta);
  return [
    `<title>${esc(p.titulo)}</title>`,
    `<meta name="description" content="${esc(p.descripcion)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${p.tipo}" />`,
    `<meta property="og:site_name" content="${esc(tienda.nombre)}" />`,
    `<meta property="og:locale" content="es_ES" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${esc(p.titulo)}" />`,
    `<meta property="og:description" content="${esc(p.descripcion)}" />`,
    `<meta property="og:image" content="${p.imagen}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<script type="application/ld+json">${JSON.stringify(p.datos).replace(/</g, "\\u003c")}</script>`,
  ].join("\n    ");
}
