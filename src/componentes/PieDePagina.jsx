import { tienda } from "../datos.js";
import Icono from "./Icono.jsx";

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
              <Icono nombre={icono} />
              {texto}
            </a>
          ))}
        </nav>
      </div>
      <div className="ancho pie-abajo">© {new Date().getFullYear()} {tienda.nombre}</div>
    </footer>
  );
}
