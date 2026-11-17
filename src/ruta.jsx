// Navegación entre la portada y las fichas sin recargar la página
import { useEffect, useState } from "react";

export function useRuta() {
  const [ruta, setRuta] = useState(window.location.pathname);

  useEffect(() => {
    const actualizar = () => setRuta(window.location.pathname);
    window.addEventListener("popstate", actualizar);
    return () => window.removeEventListener("popstate", actualizar);
  }, []);

  return ruta;
}

export function Enlace({ a, ...resto }) {
  function ir(evento) {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return; // abrir en otra pestaña
    evento.preventDefault();
    window.history.pushState(null, "", a);
    window.dispatchEvent(new PopStateEvent("popstate"));
    window.scrollTo(0, 0);
  }
  return <a href={a} onClick={ir} {...resto} />;
}
