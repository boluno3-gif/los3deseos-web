import { lamparas } from "./datos.js";
import { useRuta } from "./ruta.jsx";
import Portada from "./paginas/Portada.jsx";
import Ficha from "./paginas/Ficha.jsx";

// Direcciones: "/" es la portada y "/lampara/lamas" la ficha de Lamas
export default function App() {
  const ruta = useRuta();
  const id = ruta.match(/^\/lampara\/([\w-]+)/)?.[1];
  const lampara = lamparas.find((l) => l.id === id);

  return lampara ? <Ficha lampara={lampara} /> : <Portada />;
}
