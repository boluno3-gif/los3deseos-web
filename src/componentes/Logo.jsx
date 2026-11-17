// Silueta de la lámpara del logo (la del sello redondo): toma el color del texto que la rodea
export default function Logo({ alto = 28 }) {
  return (
    <svg className="logo" width={alto * 2} height={alto} viewBox="0 0 64 32" fill="currentColor" aria-hidden="true">
      <g transform="translate(0 2)">
        {/* Pico */}
        <path d="M2 4.2 L18.5 12.6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        {/* Cuerpo, plano por arriba */}
        <path d="M13.6 9 L55 9 C 54 15, 52 19.6, 48 20.2 L 21 20.2 C 17 19.6, 15 15, 13.6 9 Z" />
        {/* Tapa y pomo */}
        <path d="M28.4 9.2 L31 6 L35.6 6 L38.2 9.2 Z" />
        <circle cx="33.3" cy="3.6" r="1.7" />
        {/* Asa */}
        <path d="M53.5 10.2 C 64.5 8.4, 64.5 21, 52.5 19.6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        {/* Pie y plato */}
        <path d="M25 20 L42 20 L43.6 23 L23.4 23 Z" />
        <path d="M19.5 25.4 L47.3 25.4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
