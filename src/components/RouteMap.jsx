import { useEffect, useMemo, useRef, useState } from 'react';

const VB_W = 1000;
const VB_H = 320;
const PAD = { left: 120, right: 120, top: 110, bottom: 90 };
const PIN_COLOR = '#EA4335'; // Google-style red, change here
const LINE_COLOR = '#111111';
const ACCENT = '#B0593A';

/* Convert lat/lng into SVG coordinates that fit the card */
function project(route) {
  const lat0 = route.reduce((sum, r) => sum + r.lat, 0) / route.length;
  const k = Math.cos((lat0 * Math.PI) / 180);
  const raw = route.map((r) => ({ x: r.lng * k, y: -r.lat }));

  const xs = raw.map((p) => p.x);
  const ys = raw.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;

  const innerW = VB_W - PAD.left - PAD.right;
  const innerH = VB_H - PAD.top - PAD.bottom;

  let scale = 1;
  if (w > 0 && h > 0) scale = Math.min(innerW / w, innerH / h);
  else if (w > 0) scale = innerW / w;
  else if (h > 0) scale = innerH / h;

  const ox = PAD.left + (innerW - w * scale) / 2;
  const oy = PAD.top + (innerH - h * scale) / 2;

  return raw.map((p, i) => ({
    ...route[i],
    x: ox + (p.x - minX) * scale,
    y: oy + (p.y - minY) * scale,
  }));
}

function isNearlyStraight(pts) {
  if (pts.length < 3) return true;
  const a = pts[0];
  const b = pts[pts.length - 1];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const maxDev = Math.max(
    ...pts.slice(1, -1).map((p) => Math.abs((p.x - a.x) * dy - (p.y - a.y) * dx) / len)
  );
  return maxDev < len * 0.06;
}

/* Gentle wave through stops (used for 2 stops or stops in a straight line) */
function wavePath(pts) {
  const STEPS = 28;
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const bow = Math.min(len * 0.2, 70) * (i % 2 === 0 ? 1 : -1);
    for (let s = 1; s <= STEPS; s++) {
      const t = s / STEPS;
      const off = Math.sin(Math.PI * t) * bow;
      d += ` L ${(a.x + dx * t + nx * off).toFixed(1)} ${(a.y + dy * t + ny * off).toFixed(1)}`;
    }
  }
  return d;
}

/* Smooth Catmull-Rom curve converted to cubic Beziers */
function smoothPath(pts) {
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

const css = `
.rm-line { stroke-dasharray: 1; stroke-dashoffset: 1; }
.rm-line.rm-run { animation: rm-draw 1.8s cubic-bezier(.65,0,.35,1) forwards; }
@keyframes rm-draw { to { stroke-dashoffset: 0; } }

.rm-pin {
  position: absolute; width: 30px; height: 42px; padding: 0; border: 0;
  background: none; cursor: pointer; transform: translate(-50%, -100%);
}
.rm-pin:focus-visible { outline: 2px solid ${LINE_COLOR}; outline-offset: 4px; border-radius: 8px; }
.rm-drop { position: relative; display: block; width: 100%; height: 100%; opacity: 0; }
.rm-drop.rm-run { animation: rm-drop .7s cubic-bezier(.3,1.4,.5,1) forwards; }
@keyframes rm-drop {
  0%   { opacity: 0; transform: translateY(-34px) scale(.85); }
  60%  { opacity: 1; transform: translateY(3px) scale(1); }
  100% { opacity: 1; transform: translateY(0) scale(1); }
}
.rm-lift { display: block; width: 100%; height: 100%; transform-origin: 50% 100%;
  transition: transform .25s cubic-bezier(.3,1.5,.5,1); }
.rm-lift.is-active { transform: translateY(-7px) scale(1.18); }
.rm-shadow { position: absolute; left: 50%; bottom: -3px; width: 14px; height: 5px;
  margin-left: -7px; border-radius: 50%; background: rgba(0,0,0,.28);
  transition: transform .25s ease, opacity .25s ease; }
.rm-lift.is-active ~ .rm-shadow { transform: scale(.7); opacity: .5; }

.rm-tip { position: absolute; z-index: 40; pointer-events: none; white-space: nowrap;
  animation: rm-tip .18s ease-out; }
@keyframes rm-tip { from { opacity: 0; margin-top: 4px; } to { opacity: 1; margin-top: 0; } }

@media (prefers-reduced-motion: reduce) {
  .rm-line, .rm-line.rm-run { animation: none; stroke-dashoffset: 0; }
  .rm-drop, .rm-drop.rm-run { animation: none; opacity: 1; }
  .rm-tip { animation: none; }
  .rm-lift { transition: none; }
}
`;

export default function RouteMap({ route }) {
  const boxRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(null);
  const [runKey, setRunKey] = useState(0);

  const pts = useMemo(() => (route && route.length ? project(route) : []), [route]);

  const pathD = useMemo(() => {
    if (pts.length < 2) return '';
    return isNearlyStraight(pts) ? wavePath(pts) : smoothPath(pts);
  }, [pts]);

  // Start the animation when the map scrolls into view
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!pts.length) return null;

  const n = pts.length;
  const delayFor = (i) => (n > 1 ? (i / (n - 1)) * 1.5 : 0.2);
  const activePoint = active !== null ? pts[active] : null;

  let tipStyle = null;
  if (activePoint) {
    const xPct = (activePoint.x / VB_W) * 100;
    const yPct = (activePoint.y / VB_H) * 100;
    const below = yPct < 30;
    const tx = xPct < 14 ? -12 : xPct > 86 ? -88 : -50;
    tipStyle = {
      left: `${xPct}%`,
      top: `${yPct}%`,
      transform: `translate(${tx}%, ${below ? '12px' : 'calc(-100% - 52px)'})`,
    };
  }

  return (
    <div className="w-full">
      <style>{css}</style>

      <div
        ref={boxRef}
        className="relative w-full overflow-hidden rounded-lg border border-cream-200 bg-white"
        style={{ aspectRatio: `${VB_W} / ${VB_H}` }}
        role="group"
        aria-label="Travel route"
      >
        {/* Route line */}
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {pathD && (
            <>
              {/* faint guide line */}
              <path
                d={pathD}
                fill="none"
                stroke={LINE_COLOR}
                strokeOpacity="0.14"
                strokeWidth="3"
                strokeDasharray="2 11"
                strokeLinecap="round"
              />
              {/* drawn line */}
              <path
                key={runKey}
                d={pathD}
                pathLength="1"
                fill="none"
                stroke={LINE_COLOR}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={visible ? 'rm-line rm-run' : 'rm-line'}
              />
            </>
          )}
        </svg>

        {/* Pins */}
        {pts.map((p, i) => (
          <button
            key={`${runKey}-${i}`}
            type="button"
            className="rm-pin"
            style={{
              left: `${(p.x / VB_W) * 100}%`,
              top: `${(p.y / VB_H) * 100}%`,
              zIndex: active === i ? 30 : 10,
            }}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)}
            onBlur={() => setActive(null)}
            aria-label={`Stop ${i + 1}: ${p.name}`}
          >
            <span
              className={visible ? 'rm-drop rm-run' : 'rm-drop'}
              style={{ animationDelay: `${delayFor(i)}s` }}
            >
              <span className={`rm-lift ${active === i ? 'is-active' : ''}`}>
                <svg width="30" height="42" viewBox="0 0 24 34" aria-hidden="true">
                  <path
                    d="M12 0C5.37 0 0 5.37 0 12c0 8.4 12 22 12 22s12-13.6 12-22C24 5.37 18.63 0 12 0z"
                    fill={PIN_COLOR}
                  />
                  <path
                    d="M12 0C5.37 0 0 5.37 0 12c0 8.4 12 22 12 22s12-13.6 12-22C24 5.37 18.63 0 12 0z"
                    fill="none"
                    stroke="rgba(0,0,0,0.18)"
                    strokeWidth="0.8"
                  />
                  <circle cx="12" cy="12" r="4.6" fill="#fff" />
                </svg>
              </span>
              <span className="rm-shadow" />
            </span>
          </button>
        ))}

        {/* Place name tooltip */}
        {activePoint && (
          <div className="rm-tip" style={tipStyle} role="status">
            <div className="flex items-center gap-2 rounded-full bg-black px-3.5 py-1.5 text-sm font-medium text-white shadow-lg">
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold"
                style={{ background: ACCENT }}
              >
                {active + 1}
              </span>
              {activePoint.name}
            </div>
          </div>
        )}

        {/* Replay */}
        {n > 1 && (
          <button
            type="button"
            onClick={() => {
              setActive(null);
              setRunKey((k) => k + 1);
            }}
            className="absolute right-3 top-3 z-20 flex items-center gap-1.5 rounded-full border border-cream-200 bg-white px-3 py-1.5 text-xs font-medium text-black transition hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
            Replay
          </button>
        )}
      </div>

      {/* Stop list (linked to the pins) */}
      <ol className="mt-4 flex flex-wrap gap-2">
        {pts.map((p, i) => (
          <li key={i}>
            <button
              type="button"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black ${
                active === i
                  ? 'border-black bg-black text-white'
                  : 'border-cream-200 bg-white text-black hover:border-black'
              }`}
            >
              <span
                className="flex h-5 w-5 items-center justify-center rounded-full border text-[11px] font-semibold"
                style={{
                  borderColor: active === i ? '#fff' : ACCENT,
                  color: active === i ? '#fff' : ACCENT,
                }}
              >
                {i + 1}
              </span>
              {p.name}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}