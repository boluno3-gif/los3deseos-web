// Silueta de la lámpara: toma el color del texto que la rodea
export default function Logo({ alto = 28 }) {
  return (
    <svg className="logo" width={alto * 2} height={alto} viewBox="0 0 64 32" fill="currentColor" aria-hidden="true">
      <path d="M17 16.5 C 12 15.5, 8 12, 3 10 L 4.2 8.4 C 10 10.2, 14 13, 18.5 14.2 Z" />
      <path d="M15.5 15.5 C 17.5 24, 46.5 24, 48.5 15.5 Z" />
      <path d="M23.5 15.5 C 25.5 9.5, 38.5 9.5, 40.5 15.5 Z" />
      <circle cx="32" cy="8.6" r="2.1" />
      <path d="M47.5 14.5 C 58 12.5, 58.5 22.5, 46 21" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="25" y="22.5" width="14" height="2.6" rx="1.2" />
      <rect x="21.5" y="26" width="21" height="2.8" rx="1.2" />
    </svg>
  );
}
