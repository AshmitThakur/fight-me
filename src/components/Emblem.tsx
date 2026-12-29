import { useId, type ReactNode } from "react";

/**
 * The badge of each league, all drawn by us. The metal gets better and the shape gets grander on the way up: a plain
 * disc, a shield, a hexagon with ribbons, a star with a crown, and at the top a wreath with the sun coming up.
 */
const METALS = {
  stone: ["#dcd7e2", "#a49bb0", "#6d6479"],
  bronze: ["#ffd0a1", "#d08a4c", "#8a4f22"],
  silver: ["#ffffff", "#c3cbd6", "#7d8794"],
  gold: ["#fff0a6", "#f7c61c", "#b27a00"],
  pink: ["#ffd3e4", "#ff6ba6", "#b51f63"],
};
const INK = "#17141c";

const DISC = "M60 14 A46 46 0 1 1 59.9 14 Z";
const SHIELD = "M60 10 C74 20 90 23 104 22 C106 62 94 92 60 110 C26 92 14 62 16 22 C30 23 46 20 60 10 Z";
const HEXAGON = "M60 10 L103 34 V84 L60 108 L17 84 V34 Z";
const STAR = Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 ? 43 : 53;
  const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
  return `${i ? "L" : "M"}${(60 + r * Math.cos(a)).toFixed(1)} ${(62 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ") + " Z";

const crown = <path d="M38 22 L34 -2 L48 9 L60 -7 L72 9 L86 -2 L82 22 Z" fill="#f7c61c" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />;
const ribbons = <path d="M24 82 L8 124 L26 117 L34 132 L48 100 M96 82 L112 124 L94 117 L86 132 L72 100" fill="#ff6ba6" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />;
const wreath = (
  <g fill="#57b36a" stroke={INK} strokeWidth="2.5">
    {[0, 1, 2, 3, 4, 5].flatMap((i) => [-1, 1].map((side) => {
      const a = (Math.PI / 2) + side * (0.45 + i * 0.36);
      return <ellipse key={`${i}${side}`} cx={60 + 57 * Math.cos(a)} cy={62 + 57 * Math.sin(a)} rx="12" ry="5.5" transform={`rotate(${(a * 180) / Math.PI + side * 62} ${60 + 57 * Math.cos(a)} ${62 + 57 * Math.sin(a)})`} />;
    }))}
  </g>
);

type Look = { metal: keyof typeof METALS; shape: string; behind?: ReactNode; front?: ReactNode; sign: ReactNode };

/** The signs sit in the middle, at about (60, 62). */
const LOOKS: Look[] = [
  // Lurker: an eye that watches and says nothing
  { metal: "stone", shape: DISC, sign: <><path d="M32 60 C42 42 78 42 88 60 C78 78 42 78 32 60 Z" fill="#fff" /><circle cx="60" cy="60" r="10" fill={INK} /><circle cx="64" cy="56" r="3" fill="#fff" stroke="none" /></> },
  // First-time poster: one message, and it says 1
  { metal: "stone", shape: DISC, sign: <><path d="M34 40 H86 V72 H60 L46 86 V72 H34 Z" fill="#fff" /><path d="M55 50 L61 46 V66" /></> },
  // Reply guy: the arrow under every post
  { metal: "bronze", shape: SHIELD, sign: <path d="M56 36 L32 56 L56 76 V64 C74 63 84 70 90 84 C91 62 80 48 56 47 Z" fill="#fff" /> },
  // Yapper: a megaphone
  { metal: "bronze", shape: SHIELD, sign: <><path d="M34 52 H48 L80 34 V86 L48 70 H34 Z" fill="#fff" /><path d="M42 70 L46 88 H56 L52 72" fill="#fff" /><path d="M88 50 C93 56 93 64 88 70" /></> },
  // Thread starter: a needle and its thread
  { metal: "silver", shape: SHIELD, sign: <><path d="M86 32 L46 78 L42 82 L46 72 L78 32 C82 26 90 28 86 32 Z" fill="#fff" /><path d="M80 38 C104 52 74 62 84 74 C92 86 62 94 52 86" stroke="#ff6ba6" strokeWidth="5" /></> },
  // Ratio survivor: many comments, few likes, still standing
  { metal: "silver", shape: HEXAGON, behind: ribbons, sign: <><path d="M36 82 V34 H54 V82 Z" fill="#ff6ba6" /><path d="M66 82 V68 H84 V82 Z" fill="#fff" /><path d="M69 52 L75 58 L86 44" strokeWidth="5" /></> },
  // Main character: the star of the show
  { metal: "gold", shape: STAR, behind: ribbons, sign: <path d="M60 32 L68.5 51 L89 53 L73.5 66.5 L78 87 L60 76 L42 87 L46.5 66.5 L31 53 L51.5 51 Z" fill="#fff" /> },
  // Group chat admin: the keys and the crown
  { metal: "gold", shape: STAR, front: crown, sign: <><circle cx="46" cy="62" r="13" fill="#fff" /><circle cx="46" cy="62" r="4" fill={INK} /><path d="M59 62 H90 V73 M79 62 V71" strokeWidth="6" /></> },
  // Certified yapper: the seal of approval
  { metal: "pink", shape: STAR, behind: <>{ribbons}{wreath}</>, front: crown, sign: <path d="M36 62 L53 79 L86 44" stroke="#fff" strokeWidth="13" className="[paint-order:stroke]" /> },
  // Touched grass: went outside, saw the sun
  { metal: "gold", shape: DISC, behind: wreath, front: <path d="M22 88 L30 66 L37 86 L45 60 L53 86 L61 58 L68 86 L77 62 L83 86 L91 68 L98 88 C82 114 38 114 22 88 Z" fill="#57b36a" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />, sign: <><circle cx="60" cy="48" r="13" fill="#fff" /><path d="M60 27 V22 M60 27 M81 48 H87 M33 48 H39 M75 33 L79 29 M45 33 L41 29" strokeWidth="5" /></> },
];

export function Emblem({ league, className = "", locked }: { league: number; className?: string; locked?: boolean }) {
  const id = useId();
  const { metal, shape, behind, front, sign } = LOOKS[Math.min(LOOKS.length, Math.max(1, league)) - 1];
  const [light, middle, dark] = METALS[metal];
  return (
    <svg aria-hidden="true" viewBox={behind || front ? "-12 -12 144 148" : "6 2 108 114"} className={`${className} ${locked ? "opacity-40 grayscale" : ""}`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={light} /><stop offset="0.5" stopColor={middle} /><stop offset="1" stopColor={dark} /></linearGradient>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.5" stopColor="#fff" stopOpacity="0.85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <clipPath id={`${id}c`}><path d={shape} /></clipPath>
      </defs>
      {behind}
      <path d={shape} fill={`url(#${id}m)`} />
      <path d={shape} transform="translate(60 61) scale(0.84) translate(-60 -61)" stroke={dark} strokeWidth="2.5" />
      {!locked && <g clipPath={`url(#${id}c)`}><rect className="shine" x="-50" y="-10" width="34" height="140" fill={`url(#${id}s)`} stroke="none" transform="skewX(-18)" /></g>}
      {sign}
      {front}
    </svg>
  );
}
