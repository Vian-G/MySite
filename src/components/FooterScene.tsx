import ridge from '@/assets/footer-scene.svg';

/** One side of this year's drive base in millimeters, traced from its CAD. The rover faces right. */
const TRACK = 'M463 0L444 42L401 56L-212 56L-258 47L-304 38L-350 29L-391 9L-393 -36L-353 -56L400 -56L444 -42Z';
const POSTS = [305, 102, -102];
const WHEELS = [203, 0, -203];

function Wheel({ x, y = 0, radius, turn, spokes }: { x: number; y?: number; radius: number; turn: string; spokes: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="foot-wheel" data-turn={turn}>
        <circle r={radius} />
        {Array.from({ length: spokes }, (_, i) => <path key={i} d={`M0 ${-radius * 0.3}V${-radius}`} transform={`rotate(${(i * 360) / spokes})`} />)}
        <circle r={radius * 0.28} />
      </g>
    </g>
  );
}

/** The rover crosses a lunar ridge as the reader reaches the end of the page. CSS ties its wheels and tracks to the distance it covers. */
export function FooterScene({ arc = false }: { arc?: boolean }) {
  return (
    <svg className="foot-scene" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="foot-print" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M5 0h4l-4 7H1z" /></pattern>
        <radialGradient id="foot-arc"><stop offset="0" stopColor="#fff" /><stop offset=".08" stopColor="#cfe4ff" stopOpacity=".9" /><stop offset=".3" stopColor="#f0916b" stopOpacity=".35" /><stop offset="1" stopColor="#f0916b" stopOpacity="0" /></radialGradient>
      </defs>
      <image href={ridge} width="1600" height="420" />
      {arc && (
        <g className="foot-arc">
          <circle cx="1090" cy="348" r="150" fill="url(#foot-arc)" />
          <path d="M1090 348l-46 -40M1090 348l-18 -62M1090 348l22 -58M1090 348l52 -34M1090 348l64 -8M1090 348l-60 -12" />
        </g>
      )}
      <rect className="foot-prints" y="356" width="800" height="10" fill="url(#foot-print)" />
      <g className="foot-rover">
        <g transform="translate(840 330.4) scale(.3)">
          <path className="foot-frame" d="M-292 -25H444V25H-292Z" />
          {POSTS.map((x) => <path key={x} className="foot-frame" d={`M${x - 44} -57H${x + 44}L${x + 13} -84V-150H${x - 13}V-84Z`} />)}
          <path className="foot-fill" d={TRACK} />
          {WHEELS.map((x) => <Wheel key={x} x={x} radius={48} turn="wheel" spokes={5} />)}
          <Wheel x={406} radius={48} turn="wheel" spokes={5} />
          <Wheel x={-357} y={-15} radius={40} turn="sprocket" spokes={15} />
          <path className="foot-track" d={TRACK} />
        </g>
      </g>
    </svg>
  );
}
