import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import {
  CAREER_ROLES,
  GLOSSARY_TERMS,
  GRADE_PROFILES,
  LESSONS,
  STAGE_GROUPS,
  TRACKS,
} from '../data/curriculum';
import { AppView, EngineerRole, GradeLevel, SimulationId } from '../types';
import { PWAInstallButton } from './PWAInstallControl';
import { ResilientImage } from './ResilientImage';

interface RoadmapHomeProps {
  specialization: EngineerRole | null;
  activeGrade: GradeLevel;
  completedLessonIds: string[];
  exploredSimulations: SimulationId[];
  portfolioCount: number;
  isInstalled: boolean;
  onSelectRole: (role: EngineerRole) => void;
  onOpenInstallPrompt: () => void;
  onSelectGrade: (grade: GradeLevel) => void;
  onOpenGradeLessons: (grade: GradeLevel) => void;
  onOpenSimulation: (simId: SimulationId) => void;
  onNavigate: (view: AppView) => void;
}

export function RoadmapHome({
  specialization,
  activeGrade,
  completedLessonIds,
  exploredSimulations,
  portfolioCount,
  isInstalled,
  onSelectRole,
  onOpenInstallPrompt,
  onSelectGrade,
  onOpenGradeLessons,
  onOpenSimulation,
  onNavigate,
}: RoadmapHomeProps) {
  const [libraryTab, setLibraryTab] = useState<'glossary' | 'careers'>('glossary');
  const [roleFilter, setRoleFilter] = useState<'all' | 'hardware' | 'software'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedProfile =
    GRADE_PROFILES.find((p) => p.grade === activeGrade) ?? GRADE_PROFILES[0];
  const selectedLessons = LESSONS.filter((l) => l.grade === activeGrade);
  const completedCount = completedLessonIds.length;
  const totalLessons = LESSONS.length;
  const progressPct = Math.round((completedCount / totalLessons) * 100);

  const activeRoleLabel =
    specialization === 'hardware'
      ? 'Hardware NVIDIA Engineer Track'
      : specialization === 'software'
      ? 'Software NVIDIA Engineer Track'
      : 'Grades 5 through 12 · Hardware & Software Tracks';

  const filteredGlossary = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return GLOSSARY_TERMS.filter((item) => {
      const matchRole =
        roleFilter === 'all' || item.role === 'both' || item.role === roleFilter;
      const matchSearch =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.plainSummary.toLowerCase().includes(q) ||
        item.whyItMatters.toLowerCase().includes(q);
      return matchRole && matchSearch;
    });
  }, [roleFilter, searchQuery]);

  const filteredCareers = useMemo(() => {
    return CAREER_ROLES.filter(
      (role) => roleFilter === 'all' || role.category === roleFilter,
    );
  }, [roleFilter]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-20">
      {/* Hero 2-Column Split */}
      <section className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <p className="text-sm font-medium text-[#386B00]">{activeRoleLabel}</p>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#111714] leading-[1.08]">
              Become an NVIDIA engineer, one grade at a time.
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#526059] max-w-xl">
              Master silicon logic, Verilog, C++, CUDA parallelism, real-time ray tracing, AI math, and robotics—from 5th grade circuits and pixels through a shippable 12th grade capstone.
            </p>

            {/* Hardware / Software Path Switcher */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#526059]">Active Specialization</div>
              <div
                className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1"
                role="group"
                aria-label="Choose NVIDIA engineering specialization"
              >
                <button
                  type="button"
                  onClick={() => onSelectRole('hardware')}
                  className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    specialization === 'hardware'
                      ? 'bg-white text-[#111714] shadow-xs'
                      : 'text-[#526059] hover:text-[#111714]'
                  }`}
                >
                  Hardware Engineer
                </button>
                <button
                  type="button"
                  onClick={() => onSelectRole('software')}
                  className={`rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium cursor-pointer transition-colors whitespace-nowrap ${
                    specialization === 'software'
                      ? 'bg-white text-[#111714] shadow-xs'
                      : 'text-[#526059] hover:text-[#111714]'
                  }`}
                >
                  Software Engineer
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenGradeLessons(activeGrade)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#386B00] px-5 py-3 text-sm font-medium text-white cursor-pointer transition-colors hover:bg-[#2D5600] whitespace-nowrap"
              >
                Start Grade {activeGrade}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenSimulation(selectedProfile.recommendedSim)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3DF] bg-white px-5 py-3 text-sm font-medium text-[#111714] cursor-pointer transition-colors hover:bg-[#F1F4F2] whitespace-nowrap"
              >
                Launch Interactive Lab
              </button>
              <PWAInstallButton isInstalled={isInstalled} onClick={onOpenInstallPrompt} />
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full min-h-[280px] sm:min-h-[340px] overflow-hidden rounded-xl bg-[#0D1411]">
              <ResilientImage
                src="/src/assets/images/hero_gpu_architecture_1797774814652.jpg"
                alt="Macro studio photograph of a silicon GPU processor die mounted on a dark matte engineering board."
                fallbackTitle="GPU Silicon Die Architecture"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Summary Strip Below Hero Split */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-[#DDE3DF] divide-y lg:divide-y-0 lg:divide-x divide-[#DDE3DF]">
          <div className="py-5 pr-4 lg:px-6 lg:first:pl-0">
            <div className="text-xs text-[#526059]">Grade Roadmap</div>
            <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-1">
              8 Years
            </div>
            <div className="text-xs text-[#526059] mt-0.5">Grades 5 through 12</div>
          </div>
          <div className="py-5 pl-4 lg:px-6">
            <div className="text-xs text-[#526059]">Lessons Completed</div>
            <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-1">
              {completedCount} / {totalLessons}
            </div>
            <div className="text-xs text-[#526059] mt-0.5 tabular-nums">{progressPct}% complete</div>
          </div>
          <div className="py-5 pr-4 lg:px-6">
            <div className="text-xs text-[#526059]">Labs Explored</div>
            <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-1">
              {exploredSimulations.length} / 5
            </div>
            <div className="text-xs text-[#526059] mt-0.5">Interactive simulations</div>
          </div>
          <div className="py-5 pl-4 lg:px-6 lg:last:pr-0">
            <div className="text-xs text-[#526059]">Portfolio Projects</div>
            <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-1">
              {portfolioCount}
            </div>
            <div className="text-xs text-[#526059] mt-0.5">Saved to logbook</div>
          </div>
        </div>
      </section>

      {/* Interactive Grade 5–12 Selector & Full Study Inspector */}
      <section className="space-y-8" aria-labelledby="roadmap-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 id="roadmap-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#111714]">
              Eight-Year Hardware &amp; Software Curriculum
            </h2>
            <p className="text-sm sm:text-base text-[#526059]">
              Select any grade to inspect school courses, Hardware vs. Software goals, books, tools, and lessons.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('lessons')}
            className="text-sm font-medium text-[#386B00] hover:underline cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            Browse all {totalLessons} lessons
          </button>
        </div>

        {/* Grade Segmented Control */}
        <div
          className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 rounded-xl bg-[#EAEFEA] p-1.5"
          role="tablist"
          aria-label="Select grade level"
        >
          {GRADE_PROFILES.map((profile) => {
            const isSelected = profile.grade === activeGrade;
            const gradeLessons = LESSONS.filter((l) => l.grade === profile.grade);
            const gradeDone = gradeLessons.filter((l) =>
              completedLessonIds.includes(l.id),
            ).length;
            const allDone = gradeDone === gradeLessons.length;
            return (
              <button
                key={profile.grade}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => onSelectGrade(profile.grade)}
                className={`rounded-lg py-2.5 px-2 text-center cursor-pointer transition-colors duration-150 ${
                  isSelected
                    ? 'bg-white text-[#111714] shadow-xs'
                    : 'text-[#526059] hover:text-[#111714]'
                }`}
              >
                <div className="font-display text-sm font-semibold whitespace-nowrap tabular-nums">
                  Grade {profile.grade}
                </div>
                <div className="font-mono text-[11px] tabular-nums text-[#526059] mt-0.5">
                  {allDone ? `${gradeDone}/${gradeLessons.length} done` : `${gradeDone}/${gradeLessons.length}`}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Grade Detail Surface */}
        <div className="rounded-xl border border-[#DDE3DF] bg-white p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#526059]">
                Grade {selectedProfile.grade} · {selectedProfile.stageLabel}
              </div>
              <h3 className="font-display text-2xl font-bold text-[#111714]">
                {selectedProfile.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-[#526059]">
                {selectedProfile.focus}
              </p>
            </div>

            <div className="space-y-3 border-t border-[#EBF0EC] pt-4 text-sm">
              <div
                className={`rounded-lg p-3 ${
                  specialization === 'hardware' ? 'bg-[#F5F9EE] border border-[#386B00]/30' : 'bg-[#F6F8F7]'
                }`}
              >
                <div className="text-xs font-medium text-[#386B00]">Hardware NVIDIA Track</div>
                <div className="text-[#111714] mt-0.5 leading-relaxed">{selectedProfile.hardwareFocus}</div>
                <div className="text-xs text-[#526059] mt-1">
                  Build: <span className="font-medium text-[#111714]">{selectedProfile.hardwareProject}</span>
                </div>
              </div>

              <div
                className={`rounded-lg p-3 ${
                  specialization === 'software' ? 'bg-[#F5F9EE] border border-[#386B00]/30' : 'bg-[#F6F8F7]'
                }`}
              >
                <div className="text-xs font-medium text-[#386B00]">Software NVIDIA Track</div>
                <div className="text-[#111714] mt-0.5 leading-relaxed">{selectedProfile.softwareFocus}</div>
                <div className="text-xs text-[#526059] mt-1">
                  Build: <span className="font-medium text-[#111714]">{selectedProfile.softwareProject}</span>
                </div>
              </div>

              <div>
                <div className="text-xs text-[#526059]">Math &amp; School Classes</div>
                <div className="font-medium text-[#111714] mt-0.5">
                  {selectedProfile.mathMilestone}
                </div>
                <div className="text-xs text-[#526059] mt-1">
                  {selectedProfile.schoolCourses.join(' · ')}
                </div>
              </div>

              <div>
                <div className="text-xs text-[#526059]">Recommended Books, Tools &amp; Contests</div>
                <ul className="mt-1 space-y-1 text-xs text-[#26312C]">
                  {selectedProfile.booksAndTools.map((res) => (
                    <li key={res.title}>
                      <span className="font-medium text-[#111714]">{res.title}</span>
                      <span className="text-[#526059]"> ({res.kind}) — {res.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenGradeLessons(selectedProfile.grade)}
                className="inline-flex items-center gap-2 rounded-lg bg-[#386B00] px-4 py-2.5 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600] transition-colors whitespace-nowrap"
              >
                Open Grade {selectedProfile.grade} Lessons
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onOpenSimulation(selectedProfile.recommendedSim)}
                className="rounded-lg border border-[#DDE3DF] px-4 py-2.5 text-sm font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] transition-colors whitespace-nowrap"
              >
                Try Matching Lab
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#EBF0EC] border-t lg:border-t-0 lg:border-l border-[#EBF0EC] lg:pl-8">
            {selectedLessons.map((lesson, idx) => {
              const isDone = completedLessonIds.includes(lesson.id);
              const focusLabel =
                lesson.roleFocus === 'hardware'
                  ? 'Hardware'
                  : lesson.roleFocus === 'software'
                  ? 'Software'
                  : 'Hardware & Software';
              return (
                <div
                  key={lesson.id}
                  className="py-4 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#526059] tabular-nums">
                      <span>0{idx + 1}.</span>
                      <span>{focusLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.durationMin} min</span>
                      {isDone && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#386B00] font-medium">
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            Completed
                          </span>
                        </>
                      )}
                    </div>
                    <h4 className="font-display text-base font-semibold text-[#111714]">
                      {lesson.title}
                    </h4>
                    <p className="text-sm text-[#526059] leading-relaxed">{lesson.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenGradeLessons(lesson.grade)}
                    className="shrink-0 rounded-lg border border-[#DDE3DF] px-3 py-1.5 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] whitespace-nowrap mt-1"
                  >
                    Read
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Three Stage Editorial Showcase */}
      <section className="space-y-8" aria-labelledby="stages-heading">
        <div className="space-y-1.5">
          <h2 id="stages-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#111714]">
            Three Stages from Curious Student to Systems Builder
          </h2>
          <p className="text-sm sm:text-base text-[#526059]">
            Every year builds directly on the math, physics, hardware, and software intuition of the year before.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {STAGE_GROUPS.map((item) => (
            <button
              key={item.stage}
              type="button"
              onClick={() => onOpenGradeLessons(item.targetGrade)}
              className="group text-left rounded-xl border border-[#DDE3DF] bg-white overflow-hidden cursor-pointer transition-colors hover:border-[#386B00]/50 flex flex-col"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#101814]">
                <ResilientImage
                  src={item.image}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="p-5 sm:p-6 space-y-2 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-xs text-[#526059]">
                    {item.stage} · {item.grades}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#111714] group-hover:text-[#386B00] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#526059] leading-relaxed">{item.description}</p>
                </div>
                <div className="pt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#386B00]">
                  Explore {item.grades}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Five Core Engineering Tracks */}
      <section className="border-t border-[#DDE3DF] pt-12 space-y-8">
        <div className="space-y-1.5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111714]">
            Five Core Engineering Tracks
          </h2>
          <p className="text-sm sm:text-base text-[#526059]">
            The foundational disciplines behind GPU silicon, real-time graphics, parallel CUDA code, and autonomous machines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {TRACKS.map((track, idx) => {
            const trackLessons = LESSONS.filter((l) => l.track === track.id);
            const trackDone = trackLessons.filter((l) =>
              completedLessonIds.includes(l.id),
            ).length;
            return (
              <div key={track.id} className="border-t border-[#DDE3DF] pt-4 space-y-2">
                <div className="font-mono text-xs text-[#526059] tabular-nums">
                  0{idx + 1}. {trackDone}/{trackLessons.length} done
                </div>
                <h3 className="font-display text-base font-semibold text-[#111714]">
                  {track.label}
                </h3>
                <p className="text-sm leading-relaxed text-[#526059]">{track.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Engineering Study Reference Library (Glossary + Career Roles) */}
      <section className="border-t border-[#DDE3DF] pt-12 space-y-6" aria-labelledby="library-heading">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h2 id="library-heading" className="font-display text-2xl sm:text-3xl font-bold text-[#111714]">
              NVIDIA Engineering Reference Library
            </h2>
            <p className="text-sm sm:text-base text-[#526059]">
              Essential silicon &amp; GPU vocabulary alongside real Hardware and Software career paths and college majors.
            </p>
          </div>

          <div className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1 self-start">
            <button
              type="button"
              onClick={() => setLibraryTab('glossary')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                libraryTab === 'glossary' ? 'bg-white text-[#111714] shadow-xs' : 'text-[#526059] hover:text-[#111714]'
              }`}
            >
              Engineering Glossary ({GLOSSARY_TERMS.length})
            </button>
            <button
              type="button"
              onClick={() => setLibraryTab('careers')}
              className={`rounded-md px-3.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                libraryTab === 'careers' ? 'bg-white text-[#111714] shadow-xs' : 'text-[#526059] hover:text-[#111714]'
              }`}
            >
              Hardware &amp; Software Roles ({CAREER_ROLES.length})
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#EAEFEA] p-1 self-start">
            {(['all', 'hardware', 'software'] as const).map((filterVal) => (
              <button
                key={filterVal}
                type="button"
                onClick={() => setRoleFilter(filterVal)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap transition-colors ${
                  roleFilter === filterVal
                    ? 'bg-white text-[#111714] shadow-xs'
                    : 'text-[#526059] hover:text-[#111714]'
                }`}
              >
                {filterVal === 'all' ? 'All Paths' : filterVal === 'hardware' ? 'Hardware' : 'Software'}
              </button>
            ))}
          </div>

          {libraryTab === 'glossary' && (
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search terms (e.g., Verilog, CUDA, Tensor, SRAM)..."
              aria-label="Search engineering glossary"
              className="w-full sm:w-72 rounded-lg border border-[#DDE3DF] bg-white px-3.5 py-2 text-sm text-[#111714] placeholder:text-[#84918B] focus:border-[#386B00] focus:outline-none"
            />
          )}
        </div>

        {libraryTab === 'glossary' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredGlossary.map((item) => (
              <div
                key={item.term}
                className="rounded-xl border border-[#DDE3DF] bg-white p-5 space-y-2"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-base font-semibold text-[#111714]">
                    {item.term}
                  </h3>
                  <span className="text-xs text-[#526059] tabular-nums shrink-0">
                    Grade {item.grade}+ · {item.role === 'both' ? 'HW & SW' : item.role === 'hardware' ? 'Hardware' : 'Software'}
                  </span>
                </div>
                <p className="text-sm text-[#26312C] leading-relaxed">{item.plainSummary}</p>
                <p className="text-xs text-[#526059] leading-relaxed">
                  <span className="font-medium text-[#111714]">Why it matters: </span>
                  {item.whyItMatters}
                </p>
              </div>
            ))}
            {filteredGlossary.length === 0 && (
              <div className="md:col-span-2 rounded-xl border border-[#DDE3DF] bg-white p-8 text-center text-sm text-[#526059]">
                No glossary terms match “{searchQuery}”.
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredCareers.map((role) => (
              <div
                key={role.title}
                className="rounded-xl border border-[#DDE3DF] bg-white p-5 space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="text-xs font-medium text-[#386B00]">
                    {role.category === 'hardware' ? 'Hardware Engineering' : 'Software Engineering'}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#111714]">
                    {role.title}
                  </h3>
                  <p className="text-xs text-[#526059]">{role.teamFocus}</p>
                  <p className="text-sm text-[#26312C] leading-relaxed">{role.dailyWork}</p>
                </div>
                <div className="border-t border-[#EBF0EC] pt-3 space-y-1.5 text-xs">
                  <div className="text-[#526059]">
                    <span className="font-medium text-[#111714]">College Majors: </span>
                    {role.collegeMajors.join(' / ')}
                  </div>
                  <div className="text-[#526059]">
                    <span className="font-medium text-[#111714]">Core Skills: </span>
                    {role.keySkills.join(' · ')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
