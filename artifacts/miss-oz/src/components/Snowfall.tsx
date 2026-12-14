// Paper snowflakes drifting over the homepage photo during the holiday season.
// Decorative only: no clicks, hidden from screen readers, and switched off for people who prefer less motion.
const FLAKES = Array.from({ length: 44 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  return {
    left: `${(r(1) * 100).toFixed(1)}%`,
    size: 7 + Math.round(r(2) * 11),
    dur: (11 + r(3) * 9).toFixed(1),
    delay: (-r(4) * 20).toFixed(1),
    drift: `${Math.round((r(5) - 0.5) * 60)}px`,
    opacity: (0.7 + r(6) * 0.3).toFixed(2),
  };
});

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="flake"
          style={{
            left: f.left,
            width: f.size,
            height: f.size,
            opacity: Number(f.opacity),
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
            ['--drift' as string]: f.drift,
          }}
        />
      ))}
    </div>
  );
}

export function HollySprig({ flip = false }: { flip?: boolean }) {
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
