import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface RayTracingLabProps {
  onInteract: () => void;
}

interface Vec2 {
  x: number;
  y: number;
}

interface Segment {
  p1: Vec2;
  p2: Vec2;
  kind: 'wall' | 'mirror';
}

interface Circle {
  cx: number;
  cy: number;
  r: number;
}

const WIDTH = 640;
const HEIGHT = 380;

const SEGMENTS: Segment[] = [
  // Outer bounding walls
  { p1: { x: 20, y: 20 }, p2: { x: 620, y: 20 }, kind: 'wall' },
  { p1: { x: 620, y: 20 }, p2: { x: 620, y: 360 }, kind: 'wall' },
  { p1: { x: 620, y: 360 }, p2: { x: 20, y: 360 }, kind: 'wall' },
  { p1: { x: 20, y: 360 }, p2: { x: 20, y: 20 }, kind: 'wall' },
  // Angled mirror planes
  { p1: { x: 420, y: 50 }, p2: { x: 575, y: 170 }, kind: 'mirror' },
  { p1: { x: 350, y: 325 }, p2: { x: 565, y: 295 }, kind: 'mirror' },
];

const SPHERE: Circle = { cx: 280, cy: 195, r: 54 };

function dot(a: Vec2, b: Vec2) {
  return a.x * b.x + a.y * b.y;
}

function normalize(v: Vec2): Vec2 {
  const len = Math.hypot(v.x, v.y) || 1;
  return { x: v.x / len, y: v.y / len };
}

function reflect(d: Vec2, n: Vec2): Vec2 {
  const k = 2 * dot(d, n);
  return { x: d.x - k * n.x, y: d.y - k * n.y };
}

interface Hit {
  t: number;
  point: Vec2;
  normal: Vec2;
  reflective: boolean;
}

function intersectRay(origin: Vec2, dir: Vec2): Hit | null {
  let closest: Hit | null = null;
  const eps = 0.001;

  for (const seg of SEGMENTS) {
    const v1 = { x: origin.x - seg.p1.x, y: origin.y - seg.p1.y };
    const v2 = { x: seg.p2.x - seg.p1.x, y: seg.p2.y - seg.p1.y };
    const v3 = { x: -dir.y, y: dir.x };
    const denom = dot(v2, v3);
    if (Math.abs(denom) < 1e-6) continue;
    const t1 = (v2.x * v1.y - v2.y * v1.x) / denom;
    const t2 = dot(v1, v3) / denom;
    if (t1 > eps && t2 >= 0 && t2 <= 1) {
      if (!closest || t1 < closest.t) {
        let n = normalize({ x: -v2.y, y: v2.x });
        if (dot(dir, n) > 0) n = { x: -n.x, y: -n.y };
        closest = {
          t: t1,
          point: { x: origin.x + dir.x * t1, y: origin.y + dir.y * t1 },
          normal: n,
          reflective: seg.kind === 'mirror',
        };
      }
    }
  }

  // Circle intersection
  const oc = { x: origin.x - SPHERE.cx, y: origin.y - SPHERE.cy };
  const b = dot(oc, dir);
  const c = dot(oc, oc) - SPHERE.r * SPHERE.r;
  const disc = b * b - c;
  if (disc >= 0) {
    const t = -b - Math.sqrt(disc);
    if (t > eps && (!closest || t < closest.t)) {
      const point = { x: origin.x + dir.x * t, y: origin.y + dir.y * t };
      const normal = normalize({ x: point.x - SPHERE.cx, y: point.y - SPHERE.cy });
      closest = { t, point, normal, reflective: true };
    }
  }

  return closest;
}

export function RayTracingLab({ onInteract }: RayTracingLabProps) {
  const [sourceY, setSourceY] = useState(190);
  const [angleDeg, setAngleDeg] = useState(0);
  const [rayCount, setRayCount] = useState(9);
  const [maxBounces, setMaxBounces] = useState(3);
  const [showNormals, setShowNormals] = useState(true);

  const origin: Vec2 = { x: 64, y: sourceY };

  const tracedPaths = useMemo(() => {
    const paths: {
      points: Vec2[];
      normals: { at: Vec2; n: Vec2 }[];
      bounces: number;
    }[] = [];
    const spreadDeg = rayCount === 1 ? 0 : 44;

    for (let i = 0; i < rayCount; i++) {
      const offset = rayCount === 1 ? 0 : -spreadDeg / 2 + (spreadDeg * i) / (rayCount - 1);
      const rad = ((angleDeg + offset) * Math.PI) / 180;
      let dir = normalize({ x: Math.cos(rad), y: Math.sin(rad) });
      let pos = origin;
      const pts: Vec2[] = [pos];
      const normals: { at: Vec2; n: Vec2 }[] = [];
      let bounceCount = 0;

      for (let b = 0; b <= maxBounces; b++) {
        const hit = intersectRay(pos, dir);
        if (!hit) break;
        pts.push(hit.point);
        if (hit.reflective) {
          normals.push({ at: hit.point, n: hit.normal });
          bounceCount += 1;
          dir = normalize(reflect(dir, hit.normal));
          pos = hit.point;
        } else {
          break;
        }
      }
      paths.push({ points: pts, normals, bounces: bounceCount });
    }
    return paths;
  }, [sourceY, angleDeg, rayCount, maxBounces]);

  const totalBounces = tracedPaths.reduce((sum, p) => sum + p.bounces, 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 rounded-xl bg-[#0D1411] p-4 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              2D Optical Reflection Chamber
            </h3>
            <p className="text-xs text-[#A3B3AA] mt-0.5">
              Bright beams reflect off chrome and mirrors; dashed lines mark surface normals.
            </p>
          </div>
          <div className="font-mono text-xs text-[#9AE319] tabular-nums">
            {totalBounces} total reflections
          </div>
        </div>

        <div className="w-full overflow-hidden rounded-lg bg-[#080C0A]">
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Interactive ray tracing simulation showing light rays reflecting off a chrome sphere and two angled mirrors"
          >
            {/* Subtle engineering grid */}
            <defs>
              <pattern id="rt-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width={WIDTH} height={HEIGHT} fill="url(#rt-grid)" />

            {/* Walls & mirrors */}
            {SEGMENTS.map((seg, i) => (
              <line
                key={i}
                x1={seg.p1.x}
                y1={seg.p1.y}
                x2={seg.p2.x}
                y2={seg.p2.y}
                stroke={seg.kind === 'mirror' ? '#C7F27B' : '#314039'}
                strokeWidth={seg.kind === 'mirror' ? 4 : 2}
                strokeLinecap="round"
              />
            ))}

            {/* Reflective Sphere */}
            <circle
              cx={SPHERE.cx}
              cy={SPHERE.cy}
              r={SPHERE.r}
              fill="#192420"
              stroke="#C7F27B"
              strokeWidth={2.5}
            />
            <text
              x={SPHERE.cx}
              y={SPHERE.cy + 4}
              textAnchor="middle"
              fill="#A3B3AA"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              Mirror Sphere
            </text>

            {/* Rays */}
            {tracedPaths.map((p, idx) => {
              const d = p.points.map((pt, j) => `${j === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(' ');
              const isCenter = idx === Math.floor(tracedPaths.length / 2);
              return (
                <g key={idx}>
                  <path
                    d={d}
                    fill="none"
                    stroke={isCenter ? '#FFFFFF' : '#76B900'}
                    strokeOpacity={isCenter ? 0.95 : 0.65}
                    strokeWidth={isCenter ? 2.2 : 1.4}
                    strokeLinejoin="round"
                  />
                  {showNormals &&
                    p.normals.map((nm, k) => (
                      <line
                        key={k}
                        x1={nm.at.x}
                        y1={nm.at.y}
                        x2={nm.at.x + nm.n.x * 24}
                        y2={nm.at.y + nm.n.y * 24}
                        stroke="#F0B429"
                        strokeWidth={1.2}
                        strokeDasharray="3 3"
                        opacity={0.85}
                      />
                    ))}
                  {p.points.slice(1).map((pt, k) => (
                    <circle key={k} cx={pt.x} cy={pt.y} r={2.4} fill="#E9EFEA" opacity={0.8} />
                  ))}
                </g>
              );
            })}

            {/* Emitter */}
            <circle cx={origin.x} cy={origin.y} r={8} fill="#76B900" stroke="#FFFFFF" strokeWidth={2} />
            <text
              x={origin.x}
              y={origin.y - 16}
              textAnchor="middle"
              fill="#E9EFEA"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              Emitter
            </text>
          </svg>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 font-mono text-xs text-[#C7D4CC]">
          <span>Reflection formula: r = d − 2(d · n)n</span>
          <span className="tabular-nums">Primary rays: {rayCount} · Max bounces: {maxBounces}</span>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div>
            <h4 className="font-display text-base font-semibold text-[#111714]">Ray Parameters</h4>
            <p className="text-xs text-[#526059] mt-1">
              Move the emitter and change bounce depth to trace exact vector reflections.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Emitter Height</span>
                <span className="font-mono tabular-nums text-[#386B00]">{sourceY} px</span>
              </div>
              <input
                type="range"
                min={60}
                max={320}
                value={sourceY}
                onChange={(e) => {
                  onInteract();
                  setSourceY(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Beam Aim Angle</span>
                <span className="font-mono tabular-nums text-[#386B00]">{angleDeg}°</span>
              </div>
              <input
                type="range"
                min={-40}
                max={40}
                value={angleDeg}
                onChange={(e) => {
                  onInteract();
                  setAngleDeg(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Ray Count</span>
                <span className="font-mono tabular-nums text-[#386B00]">{rayCount} rays</span>
              </div>
              <input
                type="range"
                min={1}
                max={21}
                step={2}
                value={rayCount}
                onChange={(e) => {
                  onInteract();
                  setRayCount(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Max Bounce Depth</span>
                <span className="font-mono tabular-nums text-[#386B00]">{maxBounces} bounces</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={1}
                value={maxBounces}
                onChange={(e) => {
                  onInteract();
                  setMaxBounces(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>

            <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
              <span className="text-sm text-[#111714]">Show Surface Normals</span>
              <input
                type="checkbox"
                checked={showNormals}
                onChange={(e) => {
                  onInteract();
                  setShowNormals(e.target.checked);
                }}
                className="h-4 w-4 accent-[#386B00] cursor-pointer"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              setSourceY(190);
              setAngleDeg(0);
              setRayCount(9);
              setMaxBounces(3);
              setShowNormals(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#DDE3DF] px-4 py-2 text-sm font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] transition-colors"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Chamber
          </button>
        </div>

        <div className="border-t border-[#EBF0EC] pt-4 text-xs leading-relaxed text-[#526059]">
          <span className="font-medium text-[#111714]">Key insight: </span>
          Every ray bounce reuses the perpendicular normal vector shown in amber. Dedicated RT cores run billions of these intersection checks per second inside BVH trees.
        </div>
      </div>
    </div>
  );
}
