/** The edge the wax left when it spread, and the hollow the stamp pressed into it. */
const BORDE =
  "M184.7 100.0C185.3 104.4 185.0 109.0 184.4 113.4C183.8 117.8 182.1 121.9 181.2 126.4C180.2 130.8 180.0 135.7 178.4 140.0C176.8 144.2 174.6 148.7 171.6 152.0C168.5 155.4 164.0 157.7 160.1 160.1C156.3 162.6 152.3 164.7 148.4 166.6C144.4 168.4 140.3 169.8 136.2 171.1C132.1 172.3 128.0 173.1 124.0 173.8C120.0 174.6 116.0 175.3 112.0 175.7C108.0 176.2 104.0 176.7 100.0 176.7C96.0 176.7 92.0 176.1 88.0 175.8C84.0 175.4 80.1 174.7 75.8 174.5C71.5 174.3 66.8 174.8 62.0 174.5C57.3 174.2 51.6 174.4 47.1 172.8C42.6 171.2 38.1 168.5 35.0 165.0C31.8 161.6 30.1 156.5 28.3 152.1C26.6 147.6 25.8 142.8 24.7 138.4C23.6 133.9 22.4 129.7 21.8 125.4C21.2 121.1 20.9 116.7 21.1 112.5C21.2 108.3 22.2 104.1 22.7 100.0C23.2 95.9 23.7 92.1 24.0 88.0C24.3 83.9 23.9 79.6 24.4 75.4C24.9 71.2 25.4 66.7 27.0 62.8C28.6 58.9 31.4 55.4 33.9 51.9C36.3 48.5 39.2 45.3 41.9 41.9C44.6 38.4 46.8 34.1 50.0 31.2C53.3 28.3 57.4 26.1 61.5 24.4C65.5 22.6 70.0 21.8 74.3 20.8C78.5 19.9 82.8 19.2 87.1 18.6C91.4 18.0 95.6 17.4 100.0 17.0C104.4 16.7 108.9 16.1 113.2 16.5C117.5 17.0 122.1 18.1 126.0 20.0C129.9 22.0 133.4 25.3 136.5 28.3C139.7 31.3 142.2 35.0 145.1 38.0C147.9 41.0 150.8 43.5 153.8 46.2C156.7 49.0 160.2 51.3 163.0 54.2C165.9 57.2 168.6 60.4 170.8 63.9C173.0 67.4 174.6 71.3 176.4 75.2C178.1 79.1 179.8 83.0 181.2 87.1C182.5 91.3 184.2 95.6 184.7 100.0Z";
const HUECO =
  "M160.6 100.0C160.8 105.2 160.5 110.8 159.0 115.8C157.6 120.8 154.7 125.6 151.8 129.9C148.9 134.2 145.4 138.1 141.8 141.8C138.1 145.4 134.3 149.1 129.9 151.8C125.5 154.5 120.5 156.7 115.6 158.0C110.6 159.4 105.2 160.0 100.0 160.1C94.8 160.2 89.3 160.0 84.3 158.7C79.2 157.4 74.1 155.2 69.8 152.4C65.4 149.5 61.7 145.6 58.2 141.8C54.7 138.0 51.6 133.9 48.8 129.6C46.0 125.2 43.2 120.6 41.6 115.6C40.0 110.7 39.4 105.2 39.4 100.0C39.5 94.8 40.5 89.5 41.9 84.4C43.3 79.4 45.2 74.3 47.8 69.9C50.4 65.4 54.0 61.2 57.7 57.7C61.5 54.3 66.1 51.5 70.5 49.0C75.0 46.4 79.6 43.9 84.5 42.2C89.4 40.5 94.8 39.0 100.0 38.9C105.2 38.8 110.7 40.0 115.7 41.6C120.6 43.1 125.4 45.7 129.8 48.4C134.2 51.1 138.6 54.1 142.3 57.7C145.9 61.4 149.1 65.7 151.6 70.2C154.2 74.7 156.0 79.6 157.5 84.6C158.9 89.6 160.3 94.8 160.6 100.0Z";

/**
 * Paula's seal in burgundy wax, with her initials pressed in. All gradients, no filters: it looks the
 * same on any phone and in the PDF. Light comes from the top left, as on the rest of the sheet.
 */
export function SelloDeLacre({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden className={`overflow-visible ${className}`}>
      <defs>
        <radialGradient id="lacre-cera" cx="0.34" cy="0.26" r="0.85">
          <stop offset="0" stopColor="#c23a35" />
          <stop offset="0.4" stopColor="#951c1b" />
          <stop offset="0.78" stopColor="#6d0f10" />
          <stop offset="1" stopColor="#420607" />
        </radialGradient>
        {/* The rolled edge: lit on one side, dark on the other. */}
        <linearGradient id="lacre-canto" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#f2a79b" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#d9675c" stopOpacity="0.15" />
          <stop offset="0.65" stopColor="#2c0303" stopOpacity="0.1" />
          <stop offset="1" stopColor="#2c0303" stopOpacity="0.75" />
        </linearGradient>
        {/* The hollow is the other way round: dark where the light does not reach. */}
        <linearGradient id="lacre-hueco" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#560a0b" />
          <stop offset="0.5" stopColor="#7c1415" />
          <stop offset="1" stopColor="#9a2321" />
        </linearGradient>
        <linearGradient id="lacre-pared" x1="0.15" y1="0.1" x2="0.85" y2="0.95">
          <stop offset="0" stopColor="#270202" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#270202" stopOpacity="0.15" />
          <stop offset="0.6" stopColor="#f0a297" stopOpacity="0.1" />
          <stop offset="1" stopColor="#f0a297" stopOpacity="0.8" />
        </linearGradient>
        <radialGradient id="lacre-brillo">
          <stop offset="0" stopColor="#ffe9e2" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffe9e2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={BORDE} fill="url(#lacre-cera)" />
      <path d={BORDE} fill="none" stroke="url(#lacre-canto)" strokeWidth="3.5" transform="translate(3.4 3.4) scale(0.966)" />
      <path d={HUECO} fill="url(#lacre-hueco)" />
      <path d={HUECO} fill="none" stroke="url(#lacre-pared)" strokeWidth="4" />
      <circle cx="100" cy="100" r="53" fill="none" stroke="#320405" strokeOpacity="0.55" strokeWidth="1.4" />
      <circle cx="100.8" cy="100.8" r="53" fill="none" stroke="#eb9a8e" strokeOpacity="0.4" strokeWidth="1" />
      <Iniciales x={1.3} y={1.5} color="#f0a094" opacidad={0.7} />
      <Iniciales x={-1} y={-1.2} color="#2a0303" opacidad={0.75} />
      <Iniciales color="#600c0d" />
      <ellipse cx="62" cy="38" rx="26" ry="8" transform="rotate(-38 62 38)" fill="url(#lacre-brillo)" />
      <ellipse cx="33" cy="76" rx="5" ry="11" transform="rotate(12 33 76)" fill="url(#lacre-brillo)" opacity="0.7" />
      <ellipse cx="168" cy="139" rx="10" ry="4.5" transform="rotate(-52 168 139)" fill="url(#lacre-brillo)" opacity="0.45" />
    </svg>
  );
}

/** The letters of her monogram (Monograma, in registro-webinar/ui.tsx). Three copies, a hair apart, sink them into the wax. */
function Iniciales({ x = 0, y = 0, color, opacidad = 1 }: { x?: number; y?: number; color: string; opacidad?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill={color} opacity={opacidad}>
      <text x="85" y="120" textAnchor="middle" fontSize="61" letterSpacing="-8.8" stroke={color} strokeWidth="1.6" style={{ fontFamily: "var(--font-pinyon), cursive" }}>
        PI
      </text>
      <path d="M100 52 L101.2 56.8 L106 58 L101.2 59.2 L100 64 L98.8 59.2 L94 58 L98.8 56.8 Z" />
    </g>
  );
}
