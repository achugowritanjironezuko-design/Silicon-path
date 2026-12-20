import { useEffect, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { SIMULATION_LABELS } from '../../data/curriculum';
import { SIMULATION_QUIZZES } from '../../data/simulationQuizzes';
import { SimulationId } from '../../types';

interface SimulationQuizPanelProps {
  simId: SimulationId;
  quizScores: Record<string, { selectedIndex: number; correct: boolean }>;
  onRecordQuiz: (quizId: string, selectedIndex: number, correct: boolean) => void;
}

export function SimulationQuizPanel({
  simId,
  quizScores,
  onRecordQuiz,
}: SimulationQuizPanelProps) {
  const questions = SIMULATION_QUIZZES[simId];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [simId]);

  const current = questions[activeIndex] ?? questions[0];
  const saved = quizScores[current.id];
  const solvedCount = questions.filter((q) => quizScores[q.id]?.correct).length;

  return (
    <section
      className="rounded-xl border border-[#DDE3DF] bg-white p-6 sm:p-8 space-y-5"
      aria-labelledby="sim-quiz-heading"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EBF0EC] pb-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#386B00]">
            Lab Knowledge Check · {SIMULATION_LABELS[simId].title}
          </div>
          <h2 id="sim-quiz-heading" className="font-display text-xl font-bold text-[#111714]">
            Test What You Observed in This Lab
          </h2>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono text-xs text-[#526059] tabular-nums">
            Score: {solvedCount} / {questions.length}
          </span>
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1">
            {questions.map((q, idx) => {
              const qSaved = quizScores[q.id];
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`rounded-md px-2.5 py-1 text-xs font-mono cursor-pointer transition-colors tabular-nums ${
                    isCurrent
                      ? 'bg-white text-[#111714] font-semibold shadow-xs'
                      : qSaved?.correct
                      ? 'text-[#386B00] font-medium'
                      : 'text-[#526059] hover:text-[#111714]'
                  }`}
                >
                  Q{idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-base font-medium text-[#111714] leading-relaxed">
          {activeIndex + 1}. {current.question}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {current.options.map((opt, idx) => {
            const isPicked = saved?.selectedIndex === idx;
            const isRight = idx === current.correctIndex;
            let style =
              'border-[#DDE3DF] bg-white text-[#111714] hover:bg-[#F6F8F7]';
            if (saved) {
              if (isRight) {
                style = 'border-[#386B00] bg-[#EAF2DF] text-[#1D3900] font-medium';
              } else if (isPicked && !saved.correct) {
                style = 'border-[#B42318] bg-[#FEF3F2] text-[#7A271A]';
              }
            }
            return (
              <button
                key={idx}
                type="button"
                onClick={() =>
                  onRecordQuiz(current.id, idx, idx === current.correctIndex)
                }
                className={`text-left rounded-lg border px-4 py-3 text-sm cursor-pointer transition-colors flex items-start gap-2.5 ${style}`}
              >
                <span className="font-mono text-xs text-[#526059] mt-0.5 shrink-0">
                  {String.fromCharCode(65 + idx)}.
                </span>
                <span className="flex-1">{opt}</span>
                {saved && isRight && (
                  <Check className="h-4 w-4 text-[#386B00] shrink-0 mt-0.5" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {saved && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[#F6F8F7] border border-[#EBF0EC] p-4">
            <p className="text-sm leading-relaxed text-[#26312C]">
              <span
                className={`font-semibold ${
                  saved.correct ? 'text-[#386B00]' : 'text-[#912018]'
                }`}
              >
                {saved.correct ? 'Correct. ' : 'Try another option or review why: '}
              </span>
              {current.explanation}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              {activeIndex + 1 < questions.length ? (
                <button
                  type="button"
                  onClick={() => setActiveIndex((i) => i + 1)}
                  className="rounded-lg bg-[#386B00] px-4 py-2 text-xs font-medium text-white cursor-pointer hover:bg-[#2D5600] whitespace-nowrap"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveIndex(0)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DF] bg-white px-3.5 py-2 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#EAEFEA] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Review Q1
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
