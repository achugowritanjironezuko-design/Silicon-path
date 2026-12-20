import { useEffect, useState } from 'react';
import { ArrowRight, Check, Circle } from 'lucide-react';
import {
  GRADE_PROFILES,
  LESSONS,
  SIMULATION_LABELS,
  TRACKS,
  TRACK_LABEL_MAP,
} from '../data/curriculum';
import { EngineerRole, GradeLevel, SimulationId, TrackId } from '../types';

interface LessonsViewProps {
  specialization: EngineerRole | null;
  activeGrade: GradeLevel;
  completedLessonIds: string[];
  quizScores: Record<string, { selectedIndex: number; correct: boolean }>;
  onSelectGrade: (grade: GradeLevel) => void;
  onToggleComplete: (lessonId: string) => void;
  onRecordQuiz: (lessonId: string, selectedIndex: number, correct: boolean) => void;
  onOpenSimulation: (sim: SimulationId) => void;
}

export function LessonsView({
  specialization,
  activeGrade,
  completedLessonIds,
  quizScores,
  onSelectGrade,
  onToggleComplete,
  onRecordQuiz,
  onOpenSimulation,
}: LessonsViewProps) {
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>('all');
  const [roleFilter, setRoleFilter] = useState<'all' | 'hardware' | 'software'>(
    specialization ?? 'all',
  );
  const [quizMode, setQuizMode] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<string>('');

  useEffect(() => {
    if (specialization) {
      setRoleFilter(specialization);
    }
  }, [specialization]);

  const filteredLessons = LESSONS.filter((lesson) => {
    const matchGrade = lesson.grade === activeGrade;
    const matchTrack = trackFilter === 'all' || lesson.track === trackFilter;
    const matchRole =
      roleFilter === 'all' || lesson.roleFocus === 'both' || lesson.roleFocus === roleFilter;
    return matchGrade && matchTrack && matchRole;
  });

  useEffect(() => {
    if (!filteredLessons.some((l) => l.id === selectedLessonId)) {
      setSelectedLessonId(filteredLessons[0]?.id ?? '');
    }
  }, [activeGrade, trackFilter, roleFilter, filteredLessons, selectedLessonId]);

  const currentLesson =
    filteredLessons.find((l) => l.id === selectedLessonId) ?? filteredLessons[0] ?? null;

  const isCompleted = currentLesson ? completedLessonIds.includes(currentLesson.id) : false;
  const savedQuiz = currentLesson ? quizScores[currentLesson.id] : undefined;
  const gradeProfile = GRADE_PROFILES.find((p) => p.grade === activeGrade)!;
  const gradeLessons = LESSONS.filter((l) => l.grade === activeGrade);
  const gradeQuizCorrect = gradeLessons.filter((l) => quizScores[l.id]?.correct).length;

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-8">
      {/* Header & Grade Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#386B00]">
            Grade {activeGrade} · {gradeProfile.stageLabel}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111714]">
            {gradeProfile.title}
          </h1>
          <p className="text-sm sm:text-base text-[#526059] max-w-2xl">
            {gradeProfile.focus}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-xs font-mono text-[#526059] tabular-nums">
            Quiz: {gradeQuizCorrect}/{gradeLessons.length} passed
          </div>
          <button
            type="button"
            onClick={() => setQuizMode((q) => !q)}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
              quizMode
                ? 'bg-[#111714] text-white'
                : 'bg-[#386B00] text-white hover:bg-[#2D5600]'
            }`}
          >
            {quizMode ? 'Back to Lessons' : `Take Grade ${activeGrade} Quiz`}
          </button>
        </div>
      </div>

      {/* Grade switcher */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#EAEFEA] p-1.5">
        {GRADE_PROFILES.map((profile) => {
          const isSelected = profile.grade === activeGrade;
          return (
            <button
              key={profile.grade}
              type="button"
              onClick={() => {
                onSelectGrade(profile.grade);
                setTrackFilter('all');
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap tabular-nums ${
                isSelected
                  ? 'bg-white text-[#111714] shadow-xs'
                  : 'text-[#526059] hover:text-[#111714]'
              }`}
            >
              Grade {profile.grade}
            </button>
          );
        })}
      </div>

      {quizMode ? (
        <section className="space-y-5" aria-label={`Grade ${activeGrade} quiz`}>
          <div className="flex items-center justify-between gap-4 border-b border-[#DDE3DF] pb-3">
            <h2 className="font-display text-xl font-bold text-[#111714]">
              Grade {activeGrade} Knowledge Quiz ({gradeQuizCorrect} of {gradeLessons.length} correct)
            </h2>
            <span className="text-xs text-[#526059]">
              Answers save automatically and mark matching lessons complete.
            </span>
          </div>

          <div className="space-y-5">
            {gradeLessons.map((lesson, qIdx) => {
              const saved = quizScores[lesson.id];
              return (
                <div
                  key={lesson.id}
                  className="rounded-xl border border-[#DDE3DF] bg-white p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#526059]">
                    <span>
                      Question {qIdx + 1} of {gradeLessons.length} · {lesson.title}
                    </span>
                    <span className="font-mono">
                      {saved?.correct ? 'PASSED' : saved ? 'REVIEW' : 'UNANSWERED'}
                    </span>
                  </div>

                  <p className="text-base font-medium text-[#111714]">
                    {lesson.quiz.question}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {lesson.quiz.options.map((opt, idx) => {
                      const isPicked = saved?.selectedIndex === idx;
                      const isRightOption = idx === lesson.quiz.correctIndex;
                      let style =
                        'border-[#DDE3DF] bg-white text-[#111714] hover:bg-[#F6F8F7]';
                      if (saved) {
                        if (isRightOption) {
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
                            onRecordQuiz(
                              lesson.id,
                              idx,
                              idx === lesson.quiz.correctIndex,
                            )
                          }
                          className={`text-left rounded-lg border px-4 py-3 text-sm cursor-pointer transition-colors ${style}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {saved && (
                    <p className="text-sm leading-relaxed text-[#26312C]">
                      <span
                        className={`font-semibold ${
                          saved.correct ? 'text-[#386B00]' : 'text-[#912018]'
                        }`}
                      >
                        {saved.correct ? 'Correct. ' : 'Not quite. '}
                      </span>
                      {lesson.quiz.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        <>
          {/* Hardware / Software Path + Track filters */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDE3DF] pb-4">
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1 self-start">
              {(['all', 'hardware', 'software'] as const).map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRoleFilter(val)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    roleFilter === val
                      ? 'bg-white text-[#111714] shadow-xs'
                      : 'text-[#526059] hover:text-[#111714]'
                  }`}
                >
                  {val === 'all'
                    ? 'All Lessons'
                    : val === 'hardware'
                    ? 'Hardware Focus'
                    : 'Software Focus'}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`cursor-pointer whitespace-nowrap transition-colors ${
                  trackFilter === 'all'
                    ? 'font-semibold text-[#386B00]'
                    : 'text-[#526059] hover:text-[#111714]'
                }`}
              >
                All Tracks
              </button>
              {TRACKS.map((track) => {
                const hasLesson = LESSONS.some(
                  (l) => l.grade === activeGrade && l.track === track.id,
                );
                if (!hasLesson) return null;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setTrackFilter(track.id)}
                    className={`cursor-pointer whitespace-nowrap transition-colors ${
                      trackFilter === track.id
                        ? 'font-semibold text-[#386B00]'
                        : 'text-[#526059] hover:text-[#111714]'
                    }`}
                  >
                    {track.label}
                  </button>
                );
              })}
            </div>
          </div>

      {filteredLessons.length === 0 || !currentLesson ? (
        <div className="rounded-xl border border-[#DDE3DF] bg-white p-10 text-center space-y-3">
          <p className="text-base font-medium text-[#111714]">
            No lessons match that filter inside Grade {activeGrade}.
          </p>
          <button
            type="button"
            onClick={() => {
              setTrackFilter('all');
              setRoleFilter('all');
            }}
            className="rounded-lg bg-[#386B00] px-4 py-2 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600]"
          >
            Show All Grade {activeGrade} Lessons
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Lesson list sidebar */}
          <div className="lg:col-span-4 space-y-2">
            {filteredLessons.map((lesson, idx) => {
              const selected = lesson.id === currentLesson.id;
              const done = completedLessonIds.includes(lesson.id);
              const focusTag =
                lesson.roleFocus === 'hardware'
                  ? 'Hardware'
                  : lesson.roleFocus === 'software'
                  ? 'Software'
                  : 'HW & SW';
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left rounded-xl p-4 cursor-pointer transition-colors border ${
                    selected
                      ? 'bg-white border-[#386B00] shadow-xs'
                      : 'bg-white/60 border-[#DDE3DF] hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#526059]">
                    <span className="tabular-nums">
                      0{idx + 1} · {focusTag} · {TRACK_LABEL_MAP[lesson.track]}
                    </span>
                    <span className="tabular-nums">{lesson.durationMin}m</span>
                  </div>
                  <div className="mt-1.5 flex items-start justify-between gap-3">
                    <span className="font-display text-sm font-semibold text-[#111714] leading-snug">
                      {lesson.title}
                    </span>
                    {done ? (
                      <Check className="h-4 w-4 text-[#386B00] shrink-0 mt-0.5" aria-label="Completed" />
                    ) : (
                      <Circle className="h-4 w-4 text-[#C5CEC8] shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active lesson reader */}
          <article className="lg:col-span-8 rounded-xl border border-[#DDE3DF] bg-white p-6 sm:p-8 space-y-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EBF0EC] pb-5">
              <div className="space-y-1.5">
                <div className="text-xs text-[#526059]">
                  Grade {currentLesson.grade} ·{' '}
                  {currentLesson.roleFocus === 'hardware'
                    ? 'Hardware Path'
                    : currentLesson.roleFocus === 'software'
                    ? 'Software Path'
                    : 'Hardware & Software'}{' '}
                  · {TRACK_LABEL_MAP[currentLesson.track]} · {currentLesson.durationMin} min
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111714]">
                  {currentLesson.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onToggleComplete(currentLesson.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                  isCompleted
                    ? 'bg-[#EAF2DF] text-[#2D5600] hover:bg-[#DDE9CE]'
                    : 'bg-[#386B00] text-white hover:bg-[#2D5600]'
                }`}
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                {isCompleted ? 'Completed' : 'Mark Complete'}
              </button>
            </div>

            <p className="text-base leading-relaxed text-[#26312C] max-w-prose">
              {currentLesson.summary}
            </p>

            {/* Key takeaways */}
            <div className="space-y-2.5">
              <h3 className="font-display text-base font-semibold text-[#111714]">
                Core Concepts
              </h3>
              <ul className="space-y-2 text-sm leading-relaxed text-[#526059] list-disc pl-5">
                {currentLesson.keyTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            {/* Code / Math / Verilog artifact */}
            <div className="rounded-xl bg-[#0D1411] overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-[#C7D4CC]">
                <span className="font-medium">{currentLesson.artifactTitle}</span>
                <span className="font-mono text-[#9AE319]">{currentLesson.artifactLanguage}</span>
              </div>
              <pre className="p-4 sm:p-5 text-xs sm:text-sm leading-relaxed text-[#E9EFEA] overflow-x-auto">
                <code>{currentLesson.artifactBody}</code>
              </pre>
            </div>

            {/* School subjects & study resources */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-[#EBF0EC] pt-5 text-xs">
              <div className="space-y-1">
                <div className="font-medium text-[#111714]">Connected School Subjects</div>
                <div className="text-[#526059]">{currentLesson.schoolSubjects.join(' · ')}</div>
              </div>
              <div className="space-y-1">
                <div className="font-medium text-[#111714]">Recommended Study Practice</div>
                <div className="text-[#526059]">
                  {currentLesson.studyResources
                    .map((r) => `${r.title} (${r.kind}): ${r.note}`)
                    .join(' ')}
                </div>
              </div>
            </div>

            {/* Hands-on milestone + simulation jump */}
            <div className="rounded-xl bg-[#F6F8F7] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-medium text-[#386B00]">Try This Next</div>
                <p className="text-sm text-[#111714] leading-relaxed">
                  {currentLesson.milestonePrompt}
                </p>
              </div>
              {currentLesson.linkedSimulation && (
                <button
                  type="button"
                  onClick={() => onOpenSimulation(currentLesson.linkedSimulation!)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DF] bg-white px-4 py-2 text-sm font-medium text-[#111714] cursor-pointer hover:bg-[#EAEFEA] whitespace-nowrap shrink-0"
                >
                  Open {SIMULATION_LABELS[currentLesson.linkedSimulation].title}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Quick Knowledge Check */}
            <div className="border-t border-[#EBF0EC] pt-6 space-y-4">
              <div className="space-y-1">
                <h3 className="font-display text-lg font-semibold text-[#111714]">
                  Check Your Understanding
                </h3>
                <p className="text-sm text-[#26312C]">{currentLesson.quiz.question}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {currentLesson.quiz.options.map((opt, idx) => {
                  const isPicked = savedQuiz?.selectedIndex === idx;
                  const isRightOption = idx === currentLesson.quiz.correctIndex;
                  let style =
                    'border-[#DDE3DF] bg-white text-[#111714] hover:bg-[#F6F8F7]';
                  if (savedQuiz) {
                    if (isRightOption) {
                      style = 'border-[#386B00] bg-[#EAF2DF] text-[#1D3900] font-medium';
                    } else if (isPicked && !savedQuiz.correct) {
                      style = 'border-[#B42318] bg-[#FEF3F2] text-[#7A271A]';
                    }
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        onRecordQuiz(
                          currentLesson.id,
                          idx,
                          idx === currentLesson.quiz.correctIndex,
                        )
                      }
                      className={`text-left rounded-lg border px-4 py-3 text-sm cursor-pointer transition-colors ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {savedQuiz && (
                <p className="text-sm leading-relaxed text-[#26312C]">
                  <span
                    className={`font-semibold ${
                      savedQuiz.correct ? 'text-[#386B00]' : 'text-[#912018]'
                    }`}
                  >
                    {savedQuiz.correct ? 'Correct — lesson marked complete. ' : 'Not quite. '}
                  </span>
                  {currentLesson.quiz.explanation}
                </p>
              )}
            </div>
          </article>
        </div>
      )}
        </>
      )}
    </div>
  );
}
