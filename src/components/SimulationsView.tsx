import { SIMULATION_LABELS } from '../data/curriculum';
import { SimulationId } from '../types';
import { CudaMatrixLab } from './simulations/CudaMatrixLab';
import { ParallelismLab } from './simulations/ParallelismLab';
import { RayTracingLab } from './simulations/RayTracingLab';
import { RoboticsPathLab } from './simulations/RoboticsPathLab';
import { SimulationQuizPanel } from './simulations/SimulationQuizPanel';
import { VlsiFloorplanLab } from './simulations/VlsiFloorplanLab';

interface SimulationsViewProps {
  activeSim: SimulationId;
  exploredSimulations: SimulationId[];
  quizScores: Record<string, { selectedIndex: number; correct: boolean }>;
  onSelectSim: (sim: SimulationId) => void;
  onMarkExplored: (sim: SimulationId) => void;
  onRecordQuiz: (quizId: string, selectedIndex: number, correct: boolean) => void;
}

const SIM_ORDER: SimulationId[] = [
  'parallelism',
  'raytracing',
  'cuda-matrix',
  'robotics',
  'vlsi-floorplan',
];

export function SimulationsView({
  activeSim,
  exploredSimulations,
  quizScores,
  onSelectSim,
  onMarkExplored,
  onRecordQuiz,
}: SimulationsViewProps) {
  const meta = SIMULATION_LABELS[activeSim];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#386B00]">
            Interactive Engineering Sandboxes · {meta.grades}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111714]">
            {meta.title}
          </h1>
          <p className="text-sm sm:text-base text-[#526059] max-w-2xl">
            {meta.subtitle}
          </p>
          <p className="text-xs text-[#526059]">{meta.roleNote}</p>
        </div>
        <div className="font-mono text-xs text-[#526059] tabular-nums shrink-0">
          Explored {exploredSimulations.length} of {SIM_ORDER.length} labs
        </div>
      </div>

      {/* Clean segmented tab switcher */}
      <div
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 rounded-xl bg-[#EAEFEA] p-1.5"
        role="tablist"
        aria-label="Choose simulation"
      >
        {SIM_ORDER.map((id) => {
          const item = SIMULATION_LABELS[id];
          const isActive = activeSim === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectSim(id)}
              className={`rounded-lg px-3 py-2.5 text-left cursor-pointer transition-colors ${
                isActive
                  ? 'bg-white text-[#111714] shadow-xs'
                  : 'text-[#526059] hover:text-[#111714]'
              }`}
            >
              <div className="text-sm font-medium whitespace-nowrap truncate">{item.title}</div>
              <div className="text-xs text-[#526059] mt-0.5 whitespace-nowrap">
                {item.grades}
                {exploredSimulations.includes(id) ? ' · Explored' : ''}
              </div>
            </button>
          );
        })}
      </div>

      <div>
        {activeSim === 'parallelism' && (
          <ParallelismLab onInteract={() => onMarkExplored('parallelism')} />
        )}
        {activeSim === 'raytracing' && (
          <RayTracingLab onInteract={() => onMarkExplored('raytracing')} />
        )}
        {activeSim === 'cuda-matrix' && (
          <CudaMatrixLab onInteract={() => onMarkExplored('cuda-matrix')} />
        )}
        {activeSim === 'robotics' && (
          <RoboticsPathLab onInteract={() => onMarkExplored('robotics')} />
        )}
        {activeSim === 'vlsi-floorplan' && (
          <VlsiFloorplanLab onInteract={() => onMarkExplored('vlsi-floorplan')} />
        )}
      </div>

      <SimulationQuizPanel
        simId={activeSim}
        quizScores={quizScores}
        onRecordQuiz={onRecordQuiz}
      />
    </div>
  );
}
