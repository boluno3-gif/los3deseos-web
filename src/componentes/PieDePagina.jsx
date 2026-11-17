import { tienda } from "../datos.js";

const iconos = {
  instagram: (
    <>
      <path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.8l1.4-2h4.6l1.4 2h1.8A2.5 2.5 0 0 1 20 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  etsy: (
    <>
      <path d="M5 8h14l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H7.7a1.5 1.5 0 0 1-1.5-1.3z" />
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
    </>
  ),
  correo: (
    <>
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
};

const contactos = [
  { icono: "instagram", texto: `Instagram · ${tienda.instagram.usuario}`, enlace: tienda.instagram.enlace },
  { icono: "etsy", texto: "Etsy · Los3Deseos", enlace: tienda.etsy },
  { icono: "correo", texto: tienda.correo, enlace: `mailto:${tienda.correo}` },
];

export default function PieDePagina() {
  return (
    <footer id="contacto" className="pie">
      <div className="ancho pie-arriba">
        <div className="pie-marca">
          <strong>{tienda.nombre}</strong>
          <span>Lámparas impresas en 3D · {tienda.ciudad}</span>
        </div>
        <nav className="pie-contactos" aria-label="Contacto">
          {contactos.map(({ icono, texto, enlace }) => (
            <a key={icono} href={enlace} target={icono === "correo" ? undefined : "_blank"} rel="noopener">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {iconos[icono]}
              </svg>
              {texto}
            </a>
          ))}
        </nav>
      </div>
      <div className="ancho pie-abajo">© {new Date().getFullYear()} {tienda.nombre}</div>
    </footer>
  );
}
