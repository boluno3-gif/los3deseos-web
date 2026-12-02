// Dibujo de cada modelo para las tarjetas: la pieza encendida con su luz cálida.
// Cuando tengas fotos reales de cada modelo, se pueden poner en su lugar.

const Luz = ({ id }) => (
  <radialGradient id={id} cx="50%" cy="45%" r="60%">
    <stop offset="0" stopColor="#FFF4D6" />
    <stop offset="0.55" stopColor="#F2B96A" />
    <stop offset="1" stopColor="#9A5A22" />
  </radialGradient>
);

export default function Forma({ forma }) {
  const id = `luz-${forma}`;
  return (
    <svg className="forma" viewBox="0 0 120 120" aria-hidden="true">
      <defs><Luz id={id} /></defs>
      {forma === "cuadro" && (
        <>
          <rect x="22" y="16" width="76" height="80" rx="4" fill="#3A2A20" />
          <rect x="29" y="23" width="62" height="66" rx="2" fill={`url(#${id})`} />
          <rect x="34" y="96" width="52" height="8" rx="2" fill="#3A2A20" />
        </>
      )}
      {forma === "cilindro" && (
        <>
          <path d="M32 22 V90 A28 8 0 0 0 88 90 V22 Z" fill={`url(#${id})`} />
          <ellipse cx="60" cy="22" rx="28" ry="8" fill="#FBE3B6" />
          <path d="M28 92 A32 9 0 0 0 92 92 V100 A32 9 0 0 1 28 100 Z" fill="#3A2A20" />
        </>
      )}
      {forma === "corazon" && (
        <>
          <path d="M60 96 C 22 72, 8 46, 24 28 C 36 16, 52 20, 60 34 C 68 20, 84 16, 96 28 C 112 46, 98 72, 60 96 Z" fill={`url(#${id})`} />
          <rect x="40" y="98" width="40" height="7" rx="2" fill="#3A2A20" />
        </>
      )}
      {forma === "luna" && (
        <>
          <circle cx="60" cy="54" r="40" fill={`url(#${id})`} />
          <g fill="#B87A3A" opacity="0.35">
            <circle cx="46" cy="40" r="7" />
            <circle cx="72" cy="62" r="9" />
            <circle cx="52" cy="72" r="4" />
            <circle cx="76" cy="36" r="4" />
          </g>
          <path d="M44 96 H76 L80 104 H40 Z" fill="#3A2A20" />
        </>
      )}
    </svg>
  );
}
