import type { BodyType } from "@/lib/constants";

/** Silhouettes de profil, dessinées dans un repère 400 × 160, sol à y = 144. */
type Shape = {
  body: string;
  windows: string[];
  doors: string;
  handles: [number, number][];
  wheels: [number, number];
  r: number;
  lamp: [number, number];
  tail: [number, number];
  sill: [number, number];
  extra?: string;
};

export const SHAPES: Record<BodyType, Shape> = {
  citadine: {
    body: "M58 122C52 116 50 104 51 92C52 80 57 74 63 68L80 42C85 34 93 30 106 28C146 22 188 23 212 31C234 39 252 52 268 65C300 69 326 75 339 86C347 94 349 106 347 116C346 121 342 124 336 124L64 124Z",
    windows: ["M86 64L97 46C100 41 104 39 111 38L157 34L157 64Z", "M167 34C186 33 200 36 211 41C226 48 239 57 248 65L167 64Z"],
    doors: "M162 34L162 118M96 90C96 80 94 74 88 66M250 68C256 84 254 104 246 118",
    handles: [[138, 76], [226, 77]], wheels: [103, 291], r: 25, lamp: [329, 88], tail: [57, 78], sill: [132, 262],
  },
  berline: {
    body: "M30 120C25 112 26 94 31 82C34 76 40 73 50 71L84 66C104 48 126 34 152 31C184 27 212 30 232 38C250 46 266 57 280 68C318 71 350 77 364 88C371 95 372 108 370 116C369 121 365 124 359 124L38 124C34 124 32 123 30 120Z",
    windows: ["M106 65C118 53 132 43 150 40L183 37L183 65Z", "M193 37C210 37 222 40 232 45C244 51 254 59 262 67L193 65Z"],
    doors: "M188 36L188 118M112 90C112 80 110 74 104 67M266 69C272 84 270 104 262 118",
    handles: [[162, 77], [244, 78]], wheels: [90, 309], r: 25, lamp: [353, 89], tail: [36, 82], sill: [120, 280],
  },
  break: {
    body: "M34 120C28 112 29 94 33 80L46 48C50 38 58 33 72 31C124 25 190 25 226 35C246 42 264 56 278 68C318 71 350 77 364 88C371 95 372 108 370 116C369 121 365 124 359 124L42 124C38 124 36 123 34 120Z",
    windows: ["M54 63L62 46C65 41 69 40 76 39L112 36L112 64Z", "M121 36L180 34L180 65L121 64Z", "M190 34C206 34 218 37 227 42C240 49 252 59 260 67L190 65Z"],
    doors: "M185 34L185 118M116 90L116 36M264 69C270 84 268 104 260 118",
    handles: [[160, 77], [242, 78]], wheels: [90, 309], r: 25, lamp: [353, 89], tail: [39, 78], sill: [120, 280],
    extra: "M80 27L212 25",
  },
  suv: {
    body: "M46 118C40 108 40 86 45 72L62 34C66 24 74 20 88 18C134 13 186 13 214 22C236 30 252 44 266 58C304 61 336 67 349 79C358 88 359 104 356 114C355 119 351 122 345 122L54 122C50 122 48 121 46 118Z",
    windows: ["M66 54L76 33C79 28 83 27 90 26L112 25L112 55Z", "M121 25L172 23L172 56L121 55Z", "M182 23C196 23 207 26 215 30C228 37 240 47 248 58L182 56Z"],
    doors: "M177 24L177 112M117 84L117 28M252 60C258 78 256 98 246 112",
    handles: [[152, 69], [230, 70]], wheels: [102, 297], r: 30, lamp: [338, 81], tail: [51, 70], sill: [136, 263],
    extra: "M92 13L200 13",
  },
  cabriolet: {
    body: "M34 120C28 112 29 96 34 84C38 78 46 75 58 73L120 68L250 68C262 68 276 69 288 71C322 74 350 80 363 90C370 97 371 109 369 116C368 121 364 124 358 124L42 124C38 124 36 123 34 120Z",
    windows: ["M266 69L222 35C219 33 214 35 216 38L240 68Z"],
    doors: "M150 72L150 118M256 71C262 84 260 104 252 118",
    handles: [[172, 80]], wheels: [94, 307], r: 26, lamp: [352, 92], tail: [40, 86], sill: [125, 277],
    extra: "M128 68C126 56 130 48 138 47C146 47 148 56 148 68M168 68C166 56 170 48 178 47C186 47 188 56 188 68",
  },
  utilitaire: {
    body: "M36 120C32 114 32 104 32 96L34 28C35 16 42 11 54 10L236 9C252 9 262 14 270 24L302 62C330 66 350 71 358 82C364 92 364 106 362 114C361 119 357 122 351 122L44 122C40 122 38 122 36 120Z",
    windows: ["M222 24L240 24C248 24 254 27 259 33L282 60C284 63 283 65 279 65L222 65Z"],
    doors: "M212 18L212 112M122 18L122 112M126 60L208 60M290 66C296 82 294 98 286 112",
    handles: [[196, 74], [234, 78]], wheels: [90, 312], r: 27, lamp: [346, 84], tail: [38, 78], sill: [122, 280],
  },
};

const HUES: Record<string, string> = {
  Blanc: "#F3F5F7", Gris: "#8D98A5", Argent: "#C3CAD2", Noir: "#2B333D", Bleu: "#2B62C4",
  Rouge: "#C5312B", Vert: "#2E7D5B", Jaune: "#F2C12E", Orange: "#E4752B", Beige: "#D3C5A8", Marron: "#75543D",
};
export const colorHex = (name?: string | null) => HUES[name ?? ""] ?? "#2B62C4";

function Wheel({ x, r }: { x: number; r: number }) {
  const y = 144 - r;
  return (
    <g>
      <circle cx={x} cy={y} r={r + 5} fill="#18202B" />
      <circle cx={x} cy={y} r={r} fill="#262F3B" />
      <g className="car-wheel" style={{ transformOrigin: `${x}px ${y}px` }}>
        <circle cx={x} cy={y} r={r * 0.66} fill="#CDD4DC" />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} transform={`rotate(${a} ${x} ${y})`} fill="#5D6875"
            d={`M${x - r * 0.13} ${y - r * 0.2}L${x - r * 0.24} ${y - r * 0.56}Q${x} ${y - r * 0.68} ${x + r * 0.24} ${y - r * 0.56}L${x + r * 0.13} ${y - r * 0.2}Z`} />
        ))}
        <circle cx={x} cy={y} r={r * 0.14} fill="#5D6875" />
      </g>
    </g>
  );
}

export function CarArt({ body, color, className, title }: { body: BodyType; color?: string | null; className?: string; title?: string }) {
  const s = SHAPES[body] ?? SHAPES.citadine;
  const id = `clip-${body}`;
  const fill = colorHex(color);
  return (
    <svg viewBox="0 0 400 160" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <defs><clipPath id={id}><path d={s.body} /></clipPath></defs>
      <ellipse cx="200" cy="145" rx="172" ry="6" fill="#0E1826" opacity=".2" />
      {s.extra && <path d={s.extra} fill={body === "cabriolet" ? "#39434F" : "none"} stroke="#39434F" strokeWidth="4" strokeLinecap="round" />}
      <path d={s.body} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {/* reflet haut, ombre basse, bas de caisse */}
        <rect y="0" width="400" height={body === "cabriolet" ? 74 : 26} fill="#fff" opacity=".16" />
        <rect y="92" width="400" height="40" fill="#0E1826" opacity=".13" />
        <rect y="113" width="400" height="20" fill="#0E1826" opacity=".5" />
        <ellipse cx={s.tail[0]} cy={s.tail[1]} rx="8" ry="9" fill="#D8362E" />
        <path d={`M${s.lamp[0] - 22} ${s.lamp[1] - 5}Q${s.lamp[0]} ${s.lamp[1] - 8} ${s.lamp[0] + 22} ${s.lamp[1] + 6}L${s.lamp[0] + 14} ${s.lamp[1] + 9}Q${s.lamp[0] - 10} ${s.lamp[1] + 8} ${s.lamp[0] - 22} ${s.lamp[1] - 5}Z`} fill="#FFF6D6" />
      </g>
      <path d={s.body} fill="none" stroke="#0E1826" strokeOpacity=".22" strokeWidth="1.5" />
      {s.windows.map((d) => <path key={d} d={d} fill="#22303F" />)}
      <g opacity=".17" fill="#fff" clipPath={`url(#${id}-w)`}>
        <clipPath id={`${id}-w`}>{s.windows.map((d) => <path key={d} d={d} />)}</clipPath>
        <path d="M100 80L150 0L172 0L122 80ZM210 80L250 0L262 0L222 80Z" />
      </g>
      <path d={s.doors} fill="none" stroke="#0E1826" strokeOpacity=".28" strokeWidth="1.6" />
      {s.handles.map(([x, y]) => <rect key={x} x={x} y={y} width="15" height="3.6" rx="1.8" fill="#0E1826" opacity=".45" />)}
      <Wheel x={s.wheels[0]} r={s.r} />
      <Wheel x={s.wheels[1]} r={s.r} />
    </svg>
  );
}
