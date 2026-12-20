import { useEffect, useMemo, useState } from 'react';
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react';

interface ParallelismLabProps {
  onInteract: () => void;
}

export function ParallelismLab({ onInteract }: ParallelismLabProps) {
  const [totalPixels, setTotalPixels] = useState(128);
  const [cpuSpeed, setCpuSpeed] = useState(4); // tasks per tick for fast 4-core CPU
  const [gpuCores, setGpuCores] = useState(32); // parallel lanes for GPU
  const [running, setRunning] = useState(false);
  const [tick, setTick] = useState(0);

  const cpuStep = cpuSpeed; // 1 unit per core per tick
  const gpuStep = Math.round(gpuCores * 0.65); // slightly slower individual core clock, massive width

  const cpuDone = Math.min(totalPixels, tick * cpuStep);
  const gpuDone = Math.min(totalPixels, tick * gpuStep);

  const cpuTotalTicks = Math.ceil(totalPixels / cpuStep);
  const gpuTotalTicks = Math.ceil(totalPixels / gpuStep);
  const maxTicks = Math.max(cpuTotalTicks, gpuTotalTicks);
  const speedup = useMemo(() => (cpuTotalTicks / gpuTotalTicks).toFixed(1), [cpuTotalTicks, gpuTotalTicks]);

  const cpuFinished = cpuDone >= totalPixels;
  const gpuFinished = gpuDone >= totalPixels;

  useEffect(() => {
    if (!running) return;
    if (cpuFinished && gpuFinished) {
      setRunning(false);
      return;
    }
    const timer = window.setInterval(() => {
      setTick((prev) => {
        if (prev + 1 >= maxTicks) {
          setRunning(false);
          return maxTicks;
        }
        return prev + 1;
      });
    }, 140);
    return () => window.clearInterval(timer);
  }, [running, cpuFinished, gpuFinished, maxTicks]);

  const handleReset = () => {
    setRunning(false);
    setTick(0);
  };

  const handleToggleRun = () => {
    onInteract();
    if (cpuFinished && gpuFinished) {
      setTick(0);
      setRunning(true);
      return;
    }
    setRunning((prev) => !prev);
  };

  const handleStep = () => {
    onInteract();
    setRunning(false);
    setTick((prev) => Math.min(maxTicks, prev + 1));
  };

  const gridCols = totalPixels <= 64 ? 8 : totalPixels <= 144 ? 12 : 16;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Left Interactive Stage */}
      <div className="lg:col-span-8 rounded-xl bg-[#0D1411] p-5 sm:p-6 text-[#E9EFEA] flex flex-col justify-between gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-white">
              Shading {totalPixels} Independent Pixels
            </h3>
            <p className="text-xs text-[#A3B3AA] mt-0.5">
              Each square represents one pixel brightness calculation in a frame.
            </p>
          </div>
          <div className="font-mono text-xs text-[#C7D4CC] tabular-nums">
            Cycle {tick} / {maxTicks}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* CPU Grid */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-white">CPU (4 Fast Cores)</span>
              <span className="font-mono text-xs tabular-nums text-[#F0B429]">
                {cpuFinished ? 'DONE' : 'RUNNING'} · {cpuDone}/{totalPixels}
              </span>
            </div>
            <div
              className="grid gap-1 rounded-lg bg-black/35 p-2.5"
              style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: totalPixels }).map((_, idx) => {
                const isDone = idx < cpuDone;
                const isActive = idx >= cpuDone && idx < cpuDone + cpuStep && !cpuFinished;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-[2px] transition-colors duration-100 ${
                      isDone
                        ? 'bg-[#D99B26]'
                        : isActive
                        ? 'bg-[#FFE08A]'
                        : 'bg-[#1D2823]'
                    }`}
                  />
                );
              })}
            </div>
            <p className="font-mono text-xs text-[#A3B3AA] tabular-nums">
              Estimated cycles: {cpuTotalTicks} ({cpuStep} pixels/cycle)
            </p>
          </div>

          {/* GPU Grid */}
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-medium text-white">GPU ({gpuCores} Parallel Cores)</span>
              <span className="font-mono text-xs tabular-nums text-[#9AE319]">
                {gpuFinished ? 'DONE' : 'RUNNING'} · {gpuDone}/{totalPixels}
              </span>
            </div>
            <div
              className="grid gap-1 rounded-lg bg-black/35 p-2.5"
              style={{ gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: totalPixels }).map((_, idx) => {
                const isDone = idx < gpuDone;
                const isActive = idx >= gpuDone && idx < gpuDone + gpuStep && !gpuFinished;
                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-[2px] transition-colors duration-100 ${
                      isDone
                        ? 'bg-[#76B900]'
                        : isActive
                        ? 'bg-[#C4F261]'
                        : 'bg-[#1D2823]'
                    }`}
                  />
                );
              })}
            </div>
            <p className="font-mono text-xs text-[#A3B3AA] tabular-nums">
              Estimated cycles: {gpuTotalTicks} ({gpuStep} pixels/cycle)
            </p>
          </div>
        </div>

        {/* Summary readout bar */}
        <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-4 text-left">
          <div>
            <div className="text-xs text-[#A3B3AA]">CPU Finish Time</div>
            <div className="font-mono text-lg font-medium text-white tabular-nums mt-0.5">
              {(cpuTotalTicks * 0.4).toFixed(1)} ms
            </div>
          </div>
          <div>
            <div className="text-xs text-[#A3B3AA]">GPU Finish Time</div>
            <div className="font-mono text-lg font-medium text-[#9AE319] tabular-nums mt-0.5">
              {(gpuTotalTicks * 0.4).toFixed(1)} ms
            </div>
          </div>
          <div>
            <div className="text-xs text-[#A3B3AA]">Parallel Speedup</div>
            <div className="font-mono text-lg font-medium text-white tabular-nums mt-0.5">
              {speedup}× faster
            </div>
          </div>
        </div>
      </div>

      {/* Right Control & Concept Deck */}
      <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-5 sm:p-6 flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div>
            <h4 className="font-display text-base font-semibold text-[#111714]">Parameters</h4>
            <p className="text-xs text-[#526059] mt-1">
              Adjust pixel count and processor width to see when parallelism wins.
            </p>
          </div>

          <div className="space-y-4">
            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>Workload Size</span>
                <span className="font-mono tabular-nums text-[#386B00]">{totalPixels} pixels</span>
              </div>
              <input
                type="range"
                min={36}
                max={256}
                step={4}
                value={totalPixels}
                onChange={(e) => {
                  onInteract();
                  setTotalPixels(Number(e.target.value));
                  setRunning(false);
                  setTick(0);
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>CPU Throughput</span>
                <span className="font-mono tabular-nums text-[#386B00]">{cpuSpeed} px / cycle</span>
              </div>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={cpuSpeed}
                onChange={(e) => {
                  onInteract();
                  setCpuSpeed(Number(e.target.value));
                  setRunning(false);
                  setTick(0);
                }}
                className="eng-slider"
              />
            </label>

            <label className="block space-y-2">
              <div className="flex justify-between text-xs font-medium text-[#111714]">
                <span>GPU Core Count</span>
                <span className="font-mono tabular-nums text-[#386B00]">{gpuCores} cores</span>
              </div>
              <input
                type="range"
                min={8}
                max={96}
                step={8}
                value={gpuCores}
                onChange={(e) => {
                  onInteract();
                  setGpuCores(Number(e.target.value));
                  setRunning(false);
                  setTick(0);
                }}
                className="eng-slider"
              />
            </label>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleToggleRun}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#386B00] px-4 py-2.5 text-sm font-medium text-white cursor-pointer transition-colors hover:bg-[#2D5600] whitespace-nowrap"
            >
              {running ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              {running ? 'Pause' : cpuFinished && gpuFinished ? 'Replay' : 'Run Race'}
            </button>
            <button
              type="button"
              onClick={handleStep}
              title="Step one cycle forward"
              className="inline-flex items-center justify-center rounded-lg border border-[#DDE3DF] bg-white px-3 py-2.5 text-[#111714] cursor-pointer hover:bg-[#F6F8F7] transition-colors"
              aria-label="Step forward"
            >
              <StepForward className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleReset}
              title="Reset simulation"
              className="inline-flex items-center justify-center rounded-lg border border-[#DDE3DF] bg-white px-3 py-2.5 text-[#111714] cursor-pointer hover:bg-[#F6F8F7] transition-colors"
              aria-label="Reset simulation"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="border-t border-[#EBF0EC] pt-4 text-xs leading-relaxed text-[#526059]">
          <span className="font-medium text-[#111714]">Key insight: </span>
          Even when each GPU core runs slightly slower than a CPU core, handling dozens or thousands of independent pixels in lockstep finishes the entire frame far faster.
        </div>
      </div>
    </div>
  );
}
