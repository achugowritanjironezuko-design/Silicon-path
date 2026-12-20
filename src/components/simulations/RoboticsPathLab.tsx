import { useMemo, useState } from 'react';
import { Play, RotateCcw, Trash2 } from 'lucide-react';

interface RoboticsPathLabProps {
  onInteract: () => void;
}

const COLS = 16;
const ROWS = 10;
const START = { x: 1, y: 5 };
const GOAL = { x: 14, y: 4 };

const INITIAL_WALLS = new Set([
  '5,2', '5,3', '5,4', '5,5', '5,6',
  '9,3', '9,4', '9,5', '9,6', '9,7',
  '10,3', '11,3',
]);

function keyOf(x: number, y: number) {
  return `${x},${y}`;
}

function findShortestPath(walls: Set<string>): { x: number; y: number }[] {
  const startKey = keyOf(START.x, START.y);
  const goalKey = keyOf(GOAL.x, GOAL.y);
  const open: string[] = [startKey];
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>([[startKey, 0]]);
  const fScore = new Map<string, number>([
    [startKey, Math.abs(START.x - GOAL.x) + Math.abs(START.y - GOAL.y)],
  ]);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (open.length > 0) {
    open.sort((a, b) => (fScore.get(a) ?? Infinity) - (fScore.get(b) ?? Infinity));
    const current = open.shift()!;
    if (current === goalKey) {
      const path: { x: number; y: number }[] = [];
      let cur: string | undefined = current;
      while (cur) {
        const [x, y] = cur.split(',').map(Number);
        path.unshift({ x, y });
        cur = cameFrom.get(cur);
      }
      return path;
    }

    const [cx, cy] = current.split(',').map(Number);
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
      const nKey = keyOf(nx, ny);
      if (walls.has(nKey)) continue;
      const tentative = (gScore.get(current) ?? Infinity) + 1;
      if (tentative < (gScore.get(nKey) ?? Infinity)) {
        cameFrom.set(nKey, current);
        gScore.set(nKey, tentative);
        fScore.set(nKey, tentative + Math.abs(nx - GOAL.x) + Math.abs(ny - GOAL.y));
        if (!open.includes(nKey)) open.push(nKey);
      }
    }
  }
  return [];
}

export function RoboticsPathLab({ onInteract }: RoboticsPathLabProps) {
  const [walls, setWalls] = useState<Set<string>>(() => new Set(INITIAL_WALLS));
  const [sensorRange, setSensorRange] = useState(5);
  const [roverIndex, setRoverIndex] = useState(0);

  const path = useMemo(() => findShortestPath(walls), [walls]);
  const safeIndex = Math.min(roverIndex, Math.max(0, path.length - 1));
  const roverPos = path[safeIndex] ?? START;

  const detectedWalls = useMemo(() => {
    const found = new Set<string>();
    walls.forEach((w) => {
      const [wx, wy] = w.split(',').map(Number);
      const dist = Math.hypot(wx - roverPos.x, wy - roverPos.y);
      if (dist <= sensorRange) found.add(w);
    });
    return found;
  }, [walls, roverPos, sensorRange]);

  const pathKeys = useMemo(() => new Set(path.map((p) => keyOf(p.x, p.y))), [path]);

  const toggleWall = (x: number, y: number) => {
    if ((x === START.x && y === START.y) || (x === GOAL.x && y === GOAL.y)) return;
    onInteract();
    setRoverIndex(0);
    setWalls((prev) => {
      const next = new Set(prev);
      const k = keyOf(x, y);
      if (next.has(k)) next.delete(k);
      else next.add(k);
      return next;
    });
  };

  const handleAdvance = () => {
    onInteract();
    if (path.length === 0) return;
    setRoverIndex((prev) => (prev + 1 < path.length ? prev + 1 : 0));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 rounded-xl bg-[#0D1411] p-5 sm:p-6 text-[#E9EFEA] flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Autonomous Rover &amp; LIDAR Grid
            </h3>
            <p className="text-xs text-[#A3B3AA] mt-0.5">
              Click any square to add or remove walls. A* recomputes the shortest path immediately.
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[#9AE319]">
            {path.length > 0 ? `${path.length - 1} steps to dock` : 'No clear route'}
          </div>
        </div>

        <div
          className="grid gap-1 rounded-lg bg-black/40 p-2.5 select-none"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: ROWS * COLS }).map((_, i) => {
            const x = i % COLS;
            const y = Math.floor(i / COLS);
            const k = keyOf(x, y);
            const isStart = x === START.x && y === START.y;
            const isGoal = x === GOAL.x && y === GOAL.y;
            const isRover = x === roverPos.x && y === roverPos.y;
            const isWall = walls.has(k);
            const isScannedWall = detectedWalls.has(k);
            const inRange = Math.hypot(x - roverPos.x, y - roverPos.y) <= sensorRange;
            const isPath = pathKeys.has(k);

            let cellClass = 'bg-[#17211D] hover:bg-[#223029]';
            if (inRange) cellClass = 'bg-[#1E2E24] hover:bg-[#273B2E]';
            if (isPath && !isWall) cellClass = 'bg-[#355511]';
            if (isWall) cellClass = isScannedWall ? 'bg-[#D99B26]' : 'bg-[#3A4741]';
            if (isStart) cellClass = 'bg-[#2B5D7A]';
            if (isGoal) cellClass = 'bg-[#5A9100]';
            if (isRover) cellClass = 'bg-[#9AE319]';

            return (
              <button
                key={k}
                type="button"
                onClick={() => toggleWall(x, y)}
                aria-label={`Grid cell ${x}, ${y}${isWall ? ' wall' : ''}${isGoal ? ' goal' : ''}`}
                className={`aspect-square rounded-[3px] cursor-pointer transition-colors duration-100 flex items-center justify-center font-mono text-[9px] font-semibold ${cellClass}`}
              >
                {isRover ? (
                  <span className="text-[#0D1411]">R</span>
                ) : isGoal ? (
                  <span className="text-white">D</span>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-3 text-xs text-[#C7D4CC]">
          <span>R = Rover</span>
          <span>D = Charging Dock</span>
          <span className="text-[#F0B429]">Amber = LIDAR Obstacle Detected</span>
          <span className="text-[#9AE319] tabular-nums">Walls hit: {detectedWalls.size}</span>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div>
            <h4 className="font-display text-base font-semibold text-[#111714]">Sensor &amp; Routing</h4>
            <p className="text-xs text-[#526059] mt-1">
              Tune LIDAR detection distance and step the rover along its computed A* route.
            </p>
          </div>

          <label className="block space-y-2">
            <div className="flex justify-between text-xs font-medium text-[#111714]">
              <span>LIDAR Range</span>
              <span className="font-mono tabular-nums text-[#386B00]">{sensorRange} tiles</span>
            </div>
            <input
              type="range"
              min={2}
              max={9}
              step={1}
              value={sensorRange}
              onChange={(e) => {
                onInteract();
                setSensorRange(Number(e.target.value));
              }}
              className="eng-slider"
            />
          </label>

          <div className="space-y-2">
            <button
              type="button"
              onClick={handleAdvance}
              disabled={path.length === 0}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#386B00] px-4 py-2.5 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600] disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {safeIndex + 1 >= path.length ? 'Restart Route' : 'Step Rover Forward'}
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setWalls(new Set(INITIAL_WALLS));
                  setRoverIndex(0);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DDE3DF] px-3 py-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Maze
              </button>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setWalls(new Set());
                  setRoverIndex(0);
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#DDE3DF] px-3 py-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Walls
              </button>
            </div>
          </div>

          <div className="border-t border-[#EBF0EC] pt-4 space-y-1.5 font-mono text-xs text-[#526059] tabular-nums">
            <div className="flex justify-between">
              <span>Rover Position</span>
              <span className="text-[#111714]">({roverPos.x}, {roverPos.y})</span>
            </div>
            <div className="flex justify-between">
              <span>Path Status</span>
              <span className="text-[#111714]">{path.length > 0 ? 'Route Found' : 'Blocked'}</span>
            </div>
            <div className="flex justify-between">
              <span>Obstacles in Scan</span>
              <span className="text-[#111714]">{detectedWalls.size}</span>
            </div>
          </div>
        </div>

        <div className="border-t border-[#EBF0EC] pt-4 text-xs leading-relaxed text-[#526059]">
          <span className="font-medium text-[#111714]">Key insight: </span>
          Autonomous vehicles combine real-time GPU perception (identifying obstacles in amber) with fast graph search so they can re-plan safely milliseconds after a scene changes.
        </div>
      </div>
    </div>
  );
}
