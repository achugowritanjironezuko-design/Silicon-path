import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';

interface CudaMatrixLabProps {
  onInteract: () => void;
}

function makeMatrix(size: number, seed: number): number[][] {
  return Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ((r * 3 + c * 2 + seed) % 5) + 1),
  );
}

export function CudaMatrixLab({ onInteract }: CudaMatrixLabProps) {
  const [size, setSize] = useState(4);
  const [blockDim, setBlockDim] = useState(2);
  const [activeRow, setActiveRow] = useState(1);
  const [activeCol, setActiveCol] = useState(2);

  const safeRow = Math.min(activeRow, size - 1);
  const safeCol = Math.min(activeCol, size - 1);

  const matA = useMemo(() => makeMatrix(size, 1), [size]);
  const matB = useMemo(() => makeMatrix(size, 3), [size]);
  const matC = useMemo(
    () =>
      Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          let sum = 0;
          for (let k = 0; k < size; k++) {
            sum += matA[r][k] * matB[k][c];
          }
          return sum;
        }),
      ),
    [matA, matB, size],
  );

  const blockX = Math.floor(safeCol / blockDim);
  const blockY = Math.floor(safeRow / blockDim);
  const threadX = safeCol % blockDim;
  const threadY = safeRow % blockDim;
  const gridDim = Math.ceil(size / blockDim);

  const dotTerms = Array.from({ length: size }, (_, k) => ({
    a: matA[safeRow][k],
    b: matB[k][safeCol],
    prod: matA[safeRow][k] * matB[k][safeCol],
  }));

  const stepCell = (delta: number) => {
    onInteract();
    const total = size * size;
    const flat = (safeRow * size + safeCol + delta + total) % total;
    setActiveRow(Math.floor(flat / size));
    setActiveCol(flat % size);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      <div className="lg:col-span-8 rounded-xl bg-[#0D1411] p-5 sm:p-6 text-[#E9EFEA] flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Thread Assignment for C = A × B
            </h3>
            <p className="text-xs text-[#A3B3AA] mt-0.5">
              Click any cell in Matrix C to inspect the GPU thread block and dot product computing it.
            </p>
          </div>
          <div className="font-mono text-xs text-[#9AE319] tabular-nums">
            Grid {gridDim}×{gridDim} · Block {blockDim}×{blockDim}
          </div>
        </div>

        {/* Matrices row */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 overflow-x-auto py-2">
          {/* Matrix A */}
          <div className="space-y-2 text-center">
            <div className="font-mono text-xs text-[#A3B3AA]">Matrix A</div>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {matA.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded flex items-center justify-center font-mono text-xs tabular-nums transition-colors ${
                      r === safeRow
                        ? 'bg-[#2C4A07] text-[#D7FA8E] border border-[#76B900]'
                        : 'bg-[#19231F] text-[#9FB0A7]'
                    }`}
                  >
                    {val}
                  </div>
                )),
              )}
            </div>
          </div>

          <span className="font-mono text-lg text-[#7E9087]">×</span>

          {/* Matrix B */}
          <div className="space-y-2 text-center">
            <div className="font-mono text-xs text-[#A3B3AA]">Matrix B</div>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {matB.map((row, r) =>
                row.map((val, c) => (
                  <div
                    key={`${r}-${c}`}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded flex items-center justify-center font-mono text-xs tabular-nums transition-colors ${
                      c === safeCol
                        ? 'bg-[#3D2E0A] text-[#FFE08A] border border-[#D99B26]'
                        : 'bg-[#19231F] text-[#9FB0A7]'
                    }`}
                  >
                    {val}
                  </div>
                )),
              )}
            </div>
          </div>

          <span className="font-mono text-lg text-[#7E9087]">=</span>

          {/* Matrix C (Interactive!) */}
          <div className="space-y-2 text-center">
            <div className="font-mono text-xs text-[#E9EFEA]">Matrix C (Click a thread)</div>
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
            >
              {matC.map((row, r) =>
                row.map((val, c) => {
                  const isTarget = r === safeRow && c === safeCol;
                  const sameBlock =
                    Math.floor(r / blockDim) === blockY && Math.floor(c / blockDim) === blockX;
                  return (
                    <button
                      type="button"
                      key={`${r}-${c}`}
                      onClick={() => {
                        onInteract();
                        setActiveRow(r);
                        setActiveCol(c);
                      }}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded flex items-center justify-center font-mono text-xs tabular-nums cursor-pointer transition-colors ${
                        isTarget
                          ? 'bg-[#76B900] text-[#0D1411] font-semibold'
                          : sameBlock
                          ? 'bg-[#26352E] text-white border border-[#76B900]/45'
                          : 'bg-[#19231F] text-[#9FB0A7] hover:bg-[#223029]'
                      }`}
                    >
                      {val}
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        </div>

        {/* Dot product breakdown */}
        <div className="rounded-lg bg-black/40 p-4 space-y-2 font-mono text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[#C7D4CC]">
            <span>
              Thread <span className="text-[#9AE319]">({threadX}, {threadY})</span> in Block{' '}
              <span className="text-[#F0B429]">({blockX}, {blockY})</span> → C[{safeRow}][{safeCol}]
            </span>
            <span className="tabular-nums">Total ops: {2 * size * size * size} FLOPs</span>
          </div>
          <div className="text-white leading-relaxed break-words">
            {dotTerms.map((t, idx) => (
              <span key={idx}>
                {idx > 0 && ' + '}
                <span className="text-[#C7F27B]">{t.a}</span>×
                <span className="text-[#FFE08A]">{t.b}</span>
              </span>
            ))}{' '}
            = <span className="text-[#9AE319] font-semibold">{matC[safeRow][safeCol]}</span>
          </div>
        </div>
      </div>

      {/* Right Control Deck */}
      <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="space-y-5">
          <div>
            <h4 className="font-display text-base font-semibold text-[#111714]">Kernel Launch</h4>
            <p className="text-xs text-[#526059] mt-1">
              Each GPU thread independently owns one output element C[row, col].
            </p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Matrix Dimension (N×N)</span>
                <span className="font-mono tabular-nums text-[#386B00]">{size}×{size}</span>
              </div>
              <input
                type="range"
                min={2}
                max={6}
                step={1}
                value={size}
                onChange={(e) => {
                  onInteract();
                  const next = Number(e.target.value);
                  setSize(next);
                  setActiveRow((r) => Math.min(r, next - 1));
                  setActiveCol((c) => Math.min(c, next - 1));
                }}
                className="eng-slider"
              />
            </label>

            <div className="space-y-2">
              <div className="text-xs font-medium text-[#111714]">Thread Block Tile Size</div>
              <div className="flex items-center gap-1 rounded-lg bg-[#F1F4F2] p-1">
                {[2, 3, 4].map((dim) => (
                  <button
                    key={dim}
                    type="button"
                    onClick={() => {
                      onInteract();
                      setBlockDim(dim);
                    }}
                    className={`flex-1 rounded-md py-1.5 text-xs font-mono cursor-pointer transition-colors ${
                      blockDim === dim
                        ? 'bg-white text-[#111714] font-medium shadow-xs'
                        : 'text-[#526059] hover:text-[#111714]'
                    }`}
                  >
                    {dim}×{dim}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => stepCell(-1)}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-[#DDE3DF] px-3 py-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous Thread
            </button>
            <button
              type="button"
              onClick={() => stepCell(1)}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-[#386B00] px-3 py-2 text-xs font-medium text-white cursor-pointer hover:bg-[#2D5600]"
            >
              Next Thread
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setSize(4);
              setBlockDim(2);
              setActiveRow(1);
              setActiveCol(2);
            }}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-[#DDE3DF] px-4 py-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Tile
          </button>
        </div>

        <pre className="rounded-lg bg-[#F6F8F7] border border-[#EBF0EC] p-3 text-[11px] leading-relaxed text-[#1F2A25] overflow-x-auto">
{`int row = blockIdx.y * blockDim.y + threadIdx.y; // ${blockY}*${blockDim}+${threadY} = ${safeRow}
int col = blockIdx.x * blockDim.x + threadIdx.x; // ${blockX}*${blockDim}+${threadX} = ${safeCol}
// All ${size * size} outputs launch together`}
        </pre>
      </div>
    </div>
  );
}
