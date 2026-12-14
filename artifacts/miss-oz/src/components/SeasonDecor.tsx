// Decorations for the seasonal patches (see seasons/themes.ts). All purely decorative:
// no clicks, hidden from screen readers, and calm for people who prefer less motion.
import { SEASON } from '../seasons';

function makeFlakes(count: number, seed: number, minSize: number, sizeRange: number) {
  return Array.from({ length: count }, (_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1 + seed) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    return {
      left: `${(r(1) * 100).toFixed(1)}%`,
      size: minSize + Math.round(r(2) * sizeRange),
      dur: (11 + r(3) * 9).toFixed(1),
      delay: (-r(4) * 20).toFixed(1),
      drift: `${Math.round((r(5) - 0.5) * 60)}px`,
      opacity: 0.7 + r(6) * 0.3,
    };
  });
}

/** Light snow over the whole page. Small and sparse so it never gets in the way of reading. */
export function SeasonPageSnow() {
  if (!SEASON?.pageSnow) return null;
  const flakes = makeFlakes(28, 100, 4, 5);
  return (
    <div className="season-page-snow" aria-hidden="true">
      {flakes.map((f, i) => (
        <span key={i} className="flake" style={{ left: f.left, width: f.size, height: f.size, opacity: f.opacity * 0.75, animationDuration: `${Number(f.dur) * 1.6}s`, animationDelay: `${f.delay}s`, ['--drift' as string]: f.drift }} />
      ))}
    </div>
  );
}

/** Baubles on ribbons hanging from the top edge of the homepage photo. */
export function SeasonOrnaments() {
  const colors = SEASON?.ornaments;
  if (!colors) return null;
  const spots = [
    { x: 6, len: 46, s: 30 }, { x: 15, len: 92, s: 38 }, { x: 25, len: 30, s: 26 },
    { x: 76, len: 64, s: 34 }, { x: 85, len: 26, s: 26 }, { x: 93, len: 84, s: 38 }, { x: 64, len: 22, s: 22 },
  ];
  return (
    <div className="season-ornaments" aria-hidden="true">
      {spots.map((o, i) => (
        <div key={i} className={`orn orn-${i}`} style={{ left: `${o.x}%`, animationDelay: `${-i * 0.7}s` }}>
          <span className="orn-string" style={{ height: o.len }} />
          <svg width={o.s} height={o.s + 6} viewBox="0 0 40 46">
            <rect x="15" y="0" width="10" height="7" rx="1.5" fill="#C9A24A" />
            <circle cx="20" cy="26" r="18" fill={colors[i % colors.length]} />
            <path d="M5 22c8 5 22 5 30 0" stroke="rgba(255,250,240,0.55)" strokeWidth="2.2" fill="none" />
            <path d="M4 30c8 5 24 5 32 0" stroke="rgba(255,250,240,0.35)" strokeWidth="1.6" fill="none" />
            <ellipse cx="13" cy="18" rx="4" ry="6" fill="rgba(255,255,255,0.45)" transform="rotate(-25 13 18)" />
          </svg>
        </div>
      ))}
    </div>
  );
}

/** A soft pile of snow sitting on top of whatever box it is placed in. */
export function SeasonSnowCap({ className = '' }: { className?: string }) {
  if (!SEASON?.snowCaps) return null;
  return (
    <svg className={`season-snowcap ${className}`} viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 14 C20 4 40 6 58 10 C78 2 104 4 122 11 C140 3 170 5 186 10 C204 1 232 4 250 11 C268 4 296 3 314 10 C334 2 362 5 380 11 C390 7 396 8 400 9 L400 22 L0 22 Z" fill="#FFFCF5" />
      <path d="M0 22 C30 16 60 19 92 17 C130 21 170 15 210 18 C250 21 300 16 340 18 C366 20 386 17 400 18 L400 22 Z" fill="rgba(210,225,235,0.55)" />
    </svg>
  );
}

export function SeasonParticles() {
  const p = SEASON?.particles;
  if (!p) return null;
  const flakes = Array.from({ length: p.count }, (_, i) => {
    const r = (n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
    return {
      left: `${(r(1) * 100).toFixed(1)}%`,
      size: 7 + Math.round(r(2) * 11),
      dur: (11 + r(3) * 9).toFixed(1),
      delay: (-r(4) * 20).toFixed(1),
      drift: `${Math.round((r(5) - 0.5) * 60)}px`,
      opacity: 0.7 + r(6) * 0.3,
    };
  });
  return (
    <div className="season-particles" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={{
            left: f.left, width: f.size, height: f.size, opacity: f.opacity,
            animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`,
            ['--drift' as string]: f.drift,
          }}
        />
      ))}
    </div>
  );
}

export function RibbonOrnament({ flip = false }: { flip?: boolean }) {
  if (SEASON?.ribbonOrnament !== 'holly') return null;
  return (
    <svg width="34" height="18" viewBox="0 0 34 18" aria-hidden="true" style={{ transform: flip ? 'scaleX(-1)' : undefined, flexShrink: 0 }}>
      <path d="M2 9c4-6 10-7 14-4-3 1-4 3-3 6-4 1-8 0-11-2z" fill="#2F6B4F" />
      <path d="M32 9c-4-6-10-7-14-4 3 1 4 3 3 6 4 1 8 0 11-2z" fill="#3E7F5E" />
      <circle cx="15" cy="11" r="2.6" fill="#B3263A" />
      <circle cx="19.5" cy="12.5" r="2.6" fill="#C93446" />
      <circle cx="17" cy="7.8" r="2.4" fill="#B3263A" />
    </svg>
  );
}

/** A draped string of little lights across the top of a section. */
export function SeasonGarland({ className = '' }: { className?: string }) {
  const g = SEASON?.garland;
  if (!g) return null;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1200;
  const swags = Math.max(2, Math.min(8, Math.round(vw / 210))), w = swags * 200, h = 40;
  const seg = w / swags;
  let path = `M0 6`;
  for (let i = 0; i < swags; i++) path += ` Q${seg * i + seg / 2} ${h} ${seg * (i + 1)} 6`;
  const bulbs: { x: number; y: number; c: string }[] = [];
  for (let i = 0; i < swags; i++) {
    for (let k = 1; k <= 4; k++) {
      const t = k / 5, x0 = seg * i, x1 = seg * (i + 1), cx = seg * i + seg / 2;
      const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x1;
      const y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * h + t * t * 6;
      bulbs.push({ x, y, c: g.colors[(i * 4 + k) % g.colors.length] });
    }
  }
  return (
    <svg className={`season-garland ${className}`} viewBox={`0 0 ${w} ${h + 16}`} aria-hidden="true">
      <path d={path} fill="none" stroke="#2F4A3A" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      {bulbs.map((b, i) => (
        <g key={i} className={i % 2 ? 'gl-b' : 'gl-a'}>
          <rect x={b.x - 2.5} y={b.y - 1} width="5" height="5" rx="1" fill="#2F4A3A" />
          <ellipse cx={b.x} cy={b.y + 9} rx="5" ry="7.5" fill={b.c} />
        </g>
      ))}
    </svg>
  );
}

export const SEASON_BAND_LINE = SEASON?.bandLine || null;
