import { useMemo, useState } from 'react';
import { RotateCw, Trash2 } from 'lucide-react';

interface VlsiFloorplanLabProps {
  onInteract: () => void;
}

type BlockKind = 'alu' | 'cache' | 'memctrl' | 'tensor';
type ToolKind = BlockKind | 'erase';
type OverlayMode = 'layout' | 'thermal';

interface PlacedBlock {
  id: string;
  kind: BlockKind;
  x: number; // column 0..7
  y: number; // row 0..7
  w: number;
  h: number;
}

interface BlockSpec {
  kind: BlockKind;
  label: string;
  shortTag: string;
  baseW: number;
  baseH: number;
  rotatable: boolean;
  powerWatts: number;
  tflops: number;
  bandwidthGBs: number;
  tileBg: string;
  tileBorder: string;
  tileText: string;
  summary: string;
}

const GRID_SIZE = 8;

const BLOCK_SPECS: Record<BlockKind, BlockSpec> = {
  alu: {
    kind: 'alu',
    label: 'SM / ALU Cluster',
    shortTag: 'ALU',
    baseW: 2,
    baseH: 2,
    rotatable: false,
    powerWatts: 34,
    tflops: 16,
    bandwidthGBs: 0,
    tileBg: '#1F4B12',
    tileBorder: '#76B900',
    tileText: '#E9F7D1',
    summary: 'Streaming Multiprocessor arithmetic cores (2×2). High compute and heat density.',
  },
  tensor: {
    kind: 'tensor',
    label: 'Tensor Core Tile',
    shortTag: 'TENSOR',
    baseW: 2,
    baseH: 2,
    rotatable: false,
    powerWatts: 42,
    tflops: 48,
    bandwidthGBs: 0,
    tileBg: '#3D2A0C',
    tileBorder: '#E5A524',
    tileText: '#FFF0C2',
    summary: 'Matrix multiply-accumulate array (2×2). Huge AI TFLOPS, highest thermal hotspot.',
  },
  cache: {
    kind: 'cache',
    label: 'L2 SRAM Cache',
    shortTag: 'L2 SRAM',
    baseW: 2,
    baseH: 1,
    rotatable: true,
    powerWatts: 8,
    tflops: 0,
    bandwidthGBs: 0,
    tileBg: '#123A4A',
    tileBorder: '#38BDF8',
    tileText: '#E0F5FE',
    summary: 'On-die shared SRAM bank (2×1). Low heat; slashes wire delay for nearby compute blocks.',
  },
  memctrl: {
    kind: 'memctrl',
    label: 'HBM Memory Ctrl',
    shortTag: 'HBM MC',
    baseW: 1,
    baseH: 2,
    rotatable: true,
    powerWatts: 10,
    tflops: 0,
    bandwidthGBs: 800,
    tileBg: '#2F264A',
    tileBorder: '#A78BFA',
    tileText: '#EFEAFE',
    summary: 'Off-die HBM channel controller (1×2). Must touch the die perimeter edge for full speed.',
  },
};

const BALANCED_PRESET: PlacedBlock[] = [
  // Perimeter HBM Memory Controllers (left & right edges)
  { id: 'b1', kind: 'memctrl', x: 0, y: 1, w: 1, h: 2 },
  { id: 'b2', kind: 'memctrl', x: 0, y: 5, w: 1, h: 2 },
  { id: 'b3', kind: 'memctrl', x: 7, y: 1, w: 1, h: 2 },
  { id: 'b4', kind: 'memctrl', x: 7, y: 5, w: 1, h: 2 },
  // Central L2 SRAM Cache spine
  { id: 'b5', kind: 'cache', x: 3, y: 0, w: 2, h: 1 },
  { id: 'b6', kind: 'cache', x: 3, y: 3, w: 2, h: 1 },
  { id: 'b7', kind: 'cache', x: 3, y: 4, w: 2, h: 1 },
  { id: 'b8', kind: 'cache', x: 3, y: 7, w: 2, h: 1 },
  // Distributed SM/ALU & Tensor Core clusters separated by cache
  { id: 'b9', kind: 'alu', x: 1, y: 1, w: 2, h: 2 },
  { id: 'b10', kind: 'tensor', x: 5, y: 1, w: 2, h: 2 },
  { id: 'b11', kind: 'tensor', x: 1, y: 5, w: 2, h: 2 },
  { id: 'b12', kind: 'alu', x: 5, y: 5, w: 2, h: 2 },
];

const HOTSPOT_PRESET: PlacedBlock[] = [
  // Clustered compute with memory controller trapped inside the die
  { id: 'h1', kind: 'tensor', x: 2, y: 2, w: 2, h: 2 },
  { id: 'h2', kind: 'tensor', x: 4, y: 2, w: 2, h: 2 },
  { id: 'h3', kind: 'alu', x: 2, y: 4, w: 2, h: 2 },
  { id: 'h4', kind: 'alu', x: 4, y: 4, w: 2, h: 2 },
  { id: 'h5', kind: 'memctrl', x: 1, y: 2, w: 1, h: 2 },
  { id: 'h6', kind: 'cache', x: 6, y: 6, w: 2, h: 1 },
];

function blockCenter(b: PlacedBlock) {
  return { cx: b.x + b.w / 2, cy: b.y + b.h / 2 };
}

function touchesPerimeter(b: PlacedBlock) {
  return b.x === 0 || b.y === 0 || b.x + b.w === GRID_SIZE || b.y + b.h === GRID_SIZE;
}

function overlaps(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  b: PlacedBlock,
) {
  return ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y;
}

export function VlsiFloorplanLab({ onInteract }: VlsiFloorplanLabProps) {
  const [blocks, setBlocks] = useState<PlacedBlock[]>(BALANCED_PRESET);
  const [tool, setTool] = useState<ToolKind>('alu');
  const [rotated, setRotated] = useState(false);
  const [hoverCell, setHoverCell] = useState<{ x: number; y: number } | null>(null);
  const [overlay, setOverlay] = useState<OverlayMode>('layout');
  const [clockGHz, setClockGHz] = useState(1.9);
  const [coolingBudgetW, setCoolingBudgetW] = useState(260);

  const activeSpec = tool === 'erase' ? null : BLOCK_SPECS[tool];
  const activeW = activeSpec
    ? activeSpec.rotatable && rotated
      ? activeSpec.baseH
      : activeSpec.baseW
    : 1;
  const activeH = activeSpec
    ? activeSpec.rotatable && rotated
      ? activeSpec.baseW
      : activeSpec.baseH
    : 1;

  const canPlaceAt = (x: number, y: number, w: number, h: number) => {
    if (x < 0 || y < 0 || x + w > GRID_SIZE || y + h > GRID_SIZE) return false;
    return !blocks.some((b) => overlaps(x, y, w, h, b));
  };

  const handleCellClick = (x: number, y: number) => {
    onInteract();
    if (tool === 'erase') {
      setBlocks((prev) => prev.filter((b) => !overlaps(x, y, 1, 1, b)));
      return;
    }

    // If clicking an existing block while same/any tool active and cannot place, remove if clicked directly?
    // Keep placement explicit: place if clear, otherwise ignore blocked click
    if (!canPlaceAt(x, y, activeW, activeH)) {
      return;
    }

    const next: PlacedBlock = {
      id: `blk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      kind: tool,
      x,
      y,
      w: activeW,
      h: activeH,
    };
    setBlocks((prev) => [...prev, next]);
  };

  // Compute physical VLSI telemetry from placed blocks + clock + cooling
  const metrics = useMemo(() => {
    const usedTiles = blocks.reduce((sum, b) => sum + b.w * b.h, 0);
    const areaPct = Math.round((usedTiles / (GRID_SIZE * GRID_SIZE)) * 100);

    const clockScale = clockGHz / 1.8;
    const dynamicFactor = Math.pow(clockScale, 1.35);

    const basePower = blocks.reduce((sum, b) => sum + BLOCK_SPECS[b.kind].powerWatts, 0);
    const totalPowerW = Math.round(basePower * dynamicFactor);

    // Per-tile thermal diffusion grid (ambient 36°C + self-heat + neighbor coupling)
    const heatGrid = Array.from({ length: GRID_SIZE }, () =>
      Array.from({ length: GRID_SIZE }, () => 36),
    );
    const coolingRatio = 250 / coolingBudgetW;

    blocks.forEach((b) => {
      const tilePower = (BLOCK_SPECS[b.kind].powerWatts * dynamicFactor) / (b.w * b.h);
      for (let ty = 0; ty < GRID_SIZE; ty++) {
        for (let tx = 0; tx < GRID_SIZE; tx++) {
          const dx = Math.max(b.x - tx, 0, tx - (b.x + b.w - 1));
          const dy = Math.max(b.y - ty, 0, ty - (b.y + b.h - 1));
          const dist = Math.hypot(dx, dy);
          if (dist <= 2.4) {
            const weight = dist === 0 ? 1.0 : dist <= 1.1 ? 0.45 : 0.16;
            heatGrid[ty][tx] += tilePower * 3.1 * weight * coolingRatio;
          }
        }
      }
    });

    let peakTempC = 36;
    for (let y = 0; y < GRID_SIZE; y++) {
      for (let x = 0; x < GRID_SIZE; x++) {
        if (heatGrid[y][x] > peakTempC) peakTempC = heatGrid[y][x];
      }
    }
    peakTempC = Math.round(peakTempC);

    // Interconnect wire delay & nearest-cache links
    const computeBlocks = blocks.filter((b) => b.kind === 'alu' || b.kind === 'tensor');
    const cacheBlocks = blocks.filter((b) => b.kind === 'cache');
    const memBlocks = blocks.filter((b) => b.kind === 'memctrl');

    const wires: { x1: number; y1: number; x2: number; y2: number; kind: 'cache' | 'mem' }[] = [];
    let sumComputeToCacheDist = 0;

    computeBlocks.forEach((cb) => {
      const c1 = blockCenter(cb);
      if (cacheBlocks.length > 0) {
        let best = cacheBlocks[0];
        let bestD = Infinity;
        cacheBlocks.forEach((ca) => {
          const c2 = blockCenter(ca);
          const d = Math.abs(c1.cx - c2.cx) + Math.abs(c1.cy - c2.cy);
          if (d < bestD) {
            bestD = d;
            best = ca;
          }
        });
        const c2 = blockCenter(best);
        wires.push({ x1: c1.cx, y1: c1.cy, x2: c2.cx, y2: c2.cy, kind: 'cache' });
        sumComputeToCacheDist += bestD;
      } else {
        sumComputeToCacheDist += 8; // penalty when no on-die cache exists
      }
    });

    let sumCacheToMemDist = 0;
    cacheBlocks.forEach((ca) => {
      const c1 = blockCenter(ca);
      if (memBlocks.length > 0) {
        let best = memBlocks[0];
        let bestD = Infinity;
        memBlocks.forEach((mc) => {
          const c2 = blockCenter(mc);
          const d = Math.abs(c1.cx - c2.cx) + Math.abs(c1.cy - c2.cy);
          if (d < bestD) {
            bestD = d;
            best = mc;
          }
        });
        const c2 = blockCenter(best);
        wires.push({ x1: c1.cx, y1: c1.cy, x2: c2.cx, y2: c2.cy, kind: 'mem' });
        sumCacheToMemDist += bestD;
      } else {
        sumCacheToMemDist += 7;
      }
    });

    const avgHopDist =
      computeBlocks.length > 0
        ? sumComputeToCacheDist / computeBlocks.length
        : 0;
    const avgMemHop =
      cacheBlocks.length > 0 ? sumCacheToMemDist / cacheBlocks.length : 0;

    // Physical gate + wire delay in picoseconds
    const clockPeriodPs = Math.round(1000 / clockGHz);
    const baseLogicPs = 255;
    const wireDelayPs =
      computeBlocks.length === 0
        ? 0
        : Math.round(avgHopDist * 42 + avgMemHop * 14);
    const criticalPathPs = computeBlocks.length === 0 ? 0 : baseLogicPs + wireDelayPs;
    const timingClosed = computeBlocks.length === 0 || criticalPathPs <= clockPeriodPs;

    // Memory bandwidth (controllers off-perimeter lose half bandwidth due to long package traces)
    let totalBandwidthGBs = 0;
    let nonEdgeMemCount = 0;
    memBlocks.forEach((mc) => {
      const onEdge = touchesPerimeter(mc);
      if (!onEdge) nonEdgeMemCount += 1;
      totalBandwidthGBs += onEdge ? BLOCK_SPECS.memctrl.bandwidthGBs : 380;
    });

    const rawTflops = blocks.reduce(
      (sum, b) => sum + BLOCK_SPECS[b.kind].tflops * clockScale,
      0,
    );

    const overPower = totalPowerW > coolingBudgetW;
    const overTemp = peakTempC >= 92;
    const throttleMultiplier = overTemp || overPower ? 0.65 : 1.0;

    // Memory-starved penalty if compute has no memory controller at all
    const memCapMultiplier =
      computeBlocks.length > 0 && memBlocks.length === 0 ? 0.25 : 1.0;

    const effectiveTflops = Math.round(rawTflops * throttleMultiplier * memCapMultiplier);

    let thermalLabel = '● NOMINAL';
    let thermalStatusClass = 'text-[#9AE319]';
    if (peakTempC >= 92 || overPower) {
      thermalLabel = '■ THROTTLED';
      thermalStatusClass = 'text-[#F97066]';
    } else if (peakTempC >= 78) {
      thermalLabel = '▲ WARM';
      thermalStatusClass = 'text-[#F0B429]';
    }

    return {
      usedTiles,
      areaPct,
      totalPowerW,
      peakTempC,
      heatGrid,
      wires,
      clockPeriodPs,
      criticalPathPs,
      timingClosed,
      totalBandwidthGBs,
      nonEdgeMemCount,
      effectiveTflops,
      thermalLabel,
      thermalStatusClass,
      computeCount: computeBlocks.length,
      cacheCount: cacheBlocks.length,
      memCount: memBlocks.length,
    };
  }, [blocks, clockGHz, coolingBudgetW]);

  const previewValid =
    hoverCell && tool !== 'erase'
      ? canPlaceAt(hoverCell.x, hoverCell.y, activeW, activeH)
      : false;

  const getHeatColor = (tempC: number) => {
    if (tempC >= 92) return 'rgba(217, 45, 32, 0.72)';
    if (tempC >= 78) return 'rgba(217, 155, 38, 0.62)';
    if (tempC >= 60) return 'rgba(118, 185, 0, 0.42)';
    return 'rgba(26, 48, 39, 0.55)';
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Silicon Die Stage */}
      <div className="lg:col-span-8 rounded-xl bg-[#0D1411] p-5 sm:p-6 text-[#E9EFEA] flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              8×8 GPU Silicon Die Floorplan
            </h3>
            <p className="text-xs text-[#A3B3AA] mt-0.5">
              Place ALUs, Tensor Cores, L2 Caches, and HBM Memory Controllers. Click a tile to place or erase.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-[#192420] p-1">
            <button
              type="button"
              onClick={() => {
                onInteract();
                setOverlay('layout');
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                overlay === 'layout' ? 'bg-[#76B900] text-[#0D1411]' : 'text-[#C7D4CC] hover:text-white'
              }`}
            >
              Block &amp; Wire Map
            </button>
            <button
              type="button"
              onClick={() => {
                onInteract();
                setOverlay('thermal');
              }}
              className={`rounded-md px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                overlay === 'thermal' ? 'bg-[#76B900] text-[#0D1411]' : 'text-[#C7D4CC] hover:text-white'
              }`}
            >
              Thermal Map
            </button>
          </div>
        </div>

        {/* Die Substrate Frame */}
        <div className="flex flex-col items-center justify-center gap-2">
          <div className="text-[11px] font-mono text-[#A3B3AA] tracking-wide">
            Package Edge · HBM Stacks &amp; PCIe I/O Pins Around Perimeter
          </div>

          <div
            className="relative w-full max-w-[460px] aspect-square rounded-xl border-2 border-[#3C4D45] bg-[#070B09] p-2.5 shadow-inner"
            onMouseLeave={() => setHoverCell(null)}
          >
            {/* Base 8x8 tile grid */}
            <div className="grid grid-cols-8 grid-rows-8 gap-1 w-full h-full">
              {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
                const x = idx % GRID_SIZE;
                const y = Math.floor(idx / GRID_SIZE);
                const isEdge = x === 0 || y === 0 || x === GRID_SIZE - 1 || y === GRID_SIZE - 1;
                const inHover =
                  hoverCell &&
                  tool !== 'erase' &&
                  x >= hoverCell.x &&
                  x < hoverCell.x + activeW &&
                  y >= hoverCell.y &&
                  y < hoverCell.y + activeH;

                let cellStyle: React.CSSProperties = {};
                if (overlay === 'thermal') {
                  cellStyle.backgroundColor = getHeatColor(metrics.heatGrid[y][x]);
                }

                return (
                  <button
                    key={`${x}-${y}`}
                    type="button"
                    onMouseEnter={() => setHoverCell({ x, y })}
                    onClick={() => handleCellClick(x, y)}
                    style={cellStyle}
                    aria-label={`Silicon tile column ${x}, row ${y}`}
                    className={`rounded-[4px] border cursor-pointer transition-colors relative flex items-center justify-center font-mono text-[10px] ${
                      inHover
                        ? previewValid
                          ? 'border-[#9AE319] bg-[#76B900]/30'
                          : 'border-[#F97066] bg-[#D92D20]/30'
                        : isEdge
                        ? 'border-[#2B3B34] bg-[#101915] hover:border-[#556E63]'
                        : 'border-[#1E2A24] bg-[#0E1512] hover:border-[#495F55]'
                    }`}
                  >
                    {overlay === 'thermal' && (
                      <span className="text-[10px] font-mono tabular-nums text-white/90">
                        {Math.round(metrics.heatGrid[y][x])}°
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Placed Blocks Overlay */}
            <div className="pointer-events-none absolute inset-2.5 grid grid-cols-8 grid-rows-8 gap-1">
              {blocks.map((b) => {
                const spec = BLOCK_SPECS[b.kind];
                const isNonEdgeMem = b.kind === 'memctrl' && !touchesPerimeter(b);
                return (
                  <div
                    key={b.id}
                    style={{
                      gridColumn: `${b.x + 1} / span ${b.w}`,
                      gridRow: `${b.y + 1} / span ${b.h}`,
                      backgroundColor:
                        overlay === 'thermal' ? 'rgba(13, 20, 17, 0.35)' : spec.tileBg,
                      borderColor: isNonEdgeMem ? '#F97066' : spec.tileBorder,
                      color: spec.tileText,
                    }}
                    className="rounded-md border-2 flex flex-col items-center justify-center px-1 text-center overflow-hidden"
                  >
                    <span className="font-mono text-[10px] sm:text-xs font-semibold leading-tight">
                      {spec.shortTag}
                    </span>
                    <span className="font-mono text-[9px] opacity-80 tabular-nums">
                      {b.w}×{b.h}
                      {isNonEdgeMem ? ' · OFF EDGE' : ''}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Interconnect Wire SVG Overlay */}
            {overlay === 'layout' && metrics.wires.length > 0 && (
              <svg
                viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
                className="pointer-events-none absolute inset-2.5 w-[calc(100%-20px)] h-[calc(100%-20px)]"
                aria-hidden="true"
              >
                {metrics.wires.map((w, idx) => (
                  <line
                    key={idx}
                    x1={w.x1}
                    y1={w.y1}
                    x2={w.x2}
                    y2={w.y2}
                    stroke={w.kind === 'cache' ? '#9AE319' : '#38BDF8'}
                    strokeWidth={0.07}
                    strokeDasharray="0.18 0.14"
                    opacity={0.75}
                  />
                ))}
              </svg>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[11px] text-[#A3B3AA]">
            <span>Green dashed wires = Compute → L2 Cache</span>
            <span>Cyan dashed wires = L2 Cache → HBM Ctrl</span>
          </div>
        </div>

        {/* Live Telemetry Readout Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 border-t border-white/10 pt-4">
          <div>
            <div className="text-[11px] text-[#A3B3AA]">Die Area</div>
            <div className="font-mono text-base font-medium text-white tabular-nums mt-0.5">
              {metrics.areaPct}% ({metrics.usedTiles}/64)
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#A3B3AA]">Junction Temp</div>
            <div className={`font-mono text-base font-medium tabular-nums mt-0.5 ${metrics.thermalStatusClass}`}>
              {metrics.peakTempC}°C {metrics.thermalLabel}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#A3B3AA]">Power Draw</div>
            <div className="font-mono text-base font-medium text-white tabular-nums mt-0.5">
              {metrics.totalPowerW} / {coolingBudgetW} W
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#A3B3AA]">Timing Closure</div>
            <div
              className={`font-mono text-base font-medium tabular-nums mt-0.5 ${
                metrics.timingClosed ? 'text-[#9AE319]' : 'text-[#F97066]'
              }`}
            >
              {metrics.criticalPathPs} / {metrics.clockPeriodPs} ps{' '}
              {metrics.timingClosed ? 'PASS' : 'FAIL'}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-[#A3B3AA]">Effective Output</div>
            <div className="font-mono text-base font-medium text-white tabular-nums mt-0.5">
              {metrics.effectiveTflops} TF · {(metrics.totalBandwidthGBs / 1000).toFixed(1)} TB/s
            </div>
          </div>
        </div>
      </div>

      {/* Right Control & Engineering Deck */}
      <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h4 className="font-display text-base font-semibold text-[#111714]">
              Silicon Blocks
            </h4>
            <button
              type="button"
              onClick={() => setRotated((r) => !r)}
              disabled={!activeSpec?.rotatable}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DF] px-2.5 py-1.5 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Rotate {activeW}×{activeH}
            </button>
          </div>

          {/* Palette */}
          <div className="grid grid-cols-1 gap-2">
            {(Object.keys(BLOCK_SPECS) as BlockKind[]).map((kind) => {
              const spec = BLOCK_SPECS[kind];
              const isSelected = tool === kind;
              const dims =
                spec.rotatable && rotated && isSelected
                  ? `${spec.baseH}×${spec.baseW}`
                  : `${spec.baseW}×${spec.baseH}`;
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => {
                    onInteract();
                    setTool(kind);
                  }}
                  className={`text-left rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-[#386B00] bg-[#F5F9EE]'
                      : 'border-[#DDE3DF] bg-white hover:bg-[#F6F8F7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#111714]">{spec.label}</span>
                    <span className="font-mono text-[11px] text-[#526059] tabular-nums">
                      {dims} · {spec.powerWatts}W
                    </span>
                  </div>
                  <p className="text-[11px] text-[#526059] mt-0.5 leading-snug">{spec.summary}</p>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                onInteract();
                setTool('erase');
              }}
              className={`flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium cursor-pointer transition-colors ${
                tool === 'erase'
                  ? 'border-[#B42318] bg-[#FEF3F2] text-[#7A271A]'
                  : 'border-[#DDE3DF] bg-white text-[#111714] hover:bg-[#F6F8F7]'
              }`}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Erase Placed Block
            </button>
          </div>

          {/* Clock & Cooling sliders */}
          <div className="space-y-3 border-t border-[#EBF0EC] pt-3">
            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Target Clock Frequency</span>
                <span className="font-mono tabular-nums text-[#386B00]">
                  {clockGHz.toFixed(1)} GHz ({metrics.clockPeriodPs} ps)
                </span>
              </div>
              <input
                type="range"
                min={1.2}
                max={2.6}
                step={0.1}
                value={clockGHz}
                onChange={(e) => {
                  onInteract();
                  setClockGHz(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Cooling Thermal Limit</span>
                <span className="font-mono tabular-nums text-[#386B00]">{coolingBudgetW} W</span>
              </div>
              <input
                type="range"
                min={140}
                max={350}
                step={10}
                value={coolingBudgetW}
                onChange={(e) => {
                  onInteract();
                  setCoolingBudgetW(Number(e.target.value));
                }}
                className="eng-slider"
              />
            </label>
          </div>

          {/* Preset floorplans */}
          <div className="space-y-1.5 border-t border-[#EBF0EC] pt-3">
            <div className="text-xs font-medium text-[#111714]">Compare Floorplans</div>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setBlocks(BALANCED_PRESET);
                }}
                className="rounded-lg border border-[#DDE3DF] py-1.5 px-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] whitespace-nowrap"
              >
                Balanced
              </button>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setBlocks(HOTSPOT_PRESET);
                }}
                className="rounded-lg border border-[#DDE3DF] py-1.5 px-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] whitespace-nowrap"
              >
                Hotspot
              </button>
              <button
                type="button"
                onClick={() => {
                  onInteract();
                  setBlocks([]);
                }}
                className="rounded-lg border border-[#DDE3DF] py-1.5 px-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] whitespace-nowrap"
              >
                Clear Die
              </button>
            </div>
          </div>
        </div>

        {/* Live Design Feedback */}
        <div className="border-t border-[#EBF0EC] pt-3 text-xs leading-relaxed text-[#526059]">
          <span className="font-medium text-[#111714]">Design Check: </span>
          {metrics.computeCount === 0
            ? 'Place SM / ALU or Tensor Core blocks to begin measuring timing and thermals.'
            : !metrics.timingClosed
            ? 'Timing violation: move L2 SRAM Cache closer to compute clusters or lower the clock frequency.'
            : metrics.nonEdgeMemCount > 0
            ? `${metrics.nonEdgeMemCount} HBM controller is off the die perimeter, cutting memory bandwidth.`
            : metrics.peakTempC >= 92
            ? 'Thermal hotspot: separate clustered ALU/Tensor blocks with L2 Cache tiles to spread heat.'
            : 'Balanced silicon layout: timing closes cleanly, memory controllers sit on the perimeter, and thermals stay nominal.'}
        </div>
      </div>
    </div>
  );
}
