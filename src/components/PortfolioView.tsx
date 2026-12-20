import { FormEvent, useState } from 'react';
import { User } from 'firebase/auth';
import { Copy, Check, LogIn, LogOut, Pencil, Plus, Trash2 } from 'lucide-react';
import { GRADE_PROFILES, LESSONS, TRACKS, TRACK_LABEL_MAP } from '../data/curriculum';
import { GradeLevel, PortfolioEntry, TrackId } from '../types';

interface PortfolioViewProps {
  studentName: string;
  completedLessonIds: string[];
  entries: PortfolioEntry[];
  user: User | null;
  syncing: boolean;
  syncError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onUpdateName: (name: string) => void;
  onAddEntry: (entry: Omit<PortfolioEntry, 'id'>) => void;
  onUpdateEntry: (id: string, patch: Partial<Omit<PortfolioEntry, 'id'>>) => void;
  onDeleteEntry: (id: string) => void;
}

export function PortfolioView({
  studentName,
  completedLessonIds,
  entries,
  user,
  syncing,
  syncError,
  onSignIn,
  onSignOut,
  onUpdateName,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
}: PortfolioViewProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [grade, setGrade] = useState<GradeLevel>(8);
  const [track, setTrack] = useState<TrackId>('graphics');
  const [summary, setSummary] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [skillsText, setSkillsText] = useState('');
  const [copied, setCopied] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setGrade(8);
    setTrack('graphics');
    setSummary('');
    setReferenceUrl('');
    setSkillsText('');
    setShowForm(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    const skills = skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    const payload = {
      title: title.trim(),
      grade,
      track,
      summary: summary.trim(),
      referenceUrl: referenceUrl.trim(),
      skills,
      completedDate: new Date().toISOString().slice(0, 10),
    };
    if (editingId) {
      onUpdateEntry(editingId, payload);
    } else {
      onAddEntry(payload);
    }
    resetForm();
  };

  const startEdit = (entry: PortfolioEntry) => {
    setEditingId(entry.id);
    setTitle(entry.title);
    setGrade(entry.grade);
    setTrack(entry.track);
    setSummary(entry.summary);
    setReferenceUrl(entry.referenceUrl);
    setSkillsText(entry.skills.join(', '));
    setShowForm(true);
  };

  const handleCopySummary = async () => {
    const header = studentName.trim()
      ? `${studentName.trim()} — Silicon Path Engineering Portfolio`
      : 'Silicon Path Engineering Portfolio';
    const trackLines = TRACKS.map((t) => {
      const total = LESSONS.filter((l) => l.track === t.id).length;
      const done = LESSONS.filter(
        (l) => l.track === t.id && completedLessonIds.includes(l.id),
      ).length;
      return `- ${t.label}: ${done}/${total} lessons`;
    });
    const projectLines = entries.map(
      (p) => `- [Grade ${p.grade} · ${TRACK_LABEL_MAP[p.track]}] ${p.title}: ${p.summary}`,
    );
    const report = [
      header,
      `Completed Lessons: ${completedLessonIds.length}/${LESSONS.length}`,
      '',
      'Track Readiness:',
      ...trackLines,
      '',
      'Logged Projects:',
      ...(projectLines.length ? projectLines : ['- None logged yet.']),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#386B00]">
            Personal Engineering Record · Grades 5–12
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111714]">
            Portfolio &amp; Readiness Logbook
          </h1>
          <p className="text-sm sm:text-base text-[#526059] max-w-2xl">
            Document every project, benchmark, and simulation you build on your path toward GPU, graphics, AI systems, or robotics engineering.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3DF] bg-white px-4 py-2 text-sm font-medium text-[#111714] cursor-pointer hover:bg-[#F1F4F2] whitespace-nowrap"
          >
            {copied ? <Check className="h-4 w-4 text-[#386B00]" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? 'Copied Summary' : 'Copy Summary'}
          </button>
          <button
            type="button"
            onClick={() => {
              if (showForm && !editingId) resetForm();
              else {
                resetForm();
                setShowForm(true);
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#386B00] px-4 py-2 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600] whitespace-nowrap"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log Project
          </button>
        </div>
      </div>

      {/* Readiness matrix + student name */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 rounded-xl border border-[#DDE3DF] bg-white p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#526059]">Student Name</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => onUpdateName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-lg border border-[#DDE3DF] px-3 py-2 text-sm text-[#111714] placeholder:text-[#84918B] focus:border-[#386B00] focus:outline-none"
              />
            </label>
            {user ? (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-[#526059] leading-relaxed">
                  {syncing
                    ? 'Syncing your progress with your account…'
                    : `Synced to ${user.email ?? 'your Google account'}.`}
                </p>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3DF] bg-white px-3 py-1.5 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7] whitespace-nowrap"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="space-y-2.5 pt-1">
                <p className="text-xs text-[#526059] leading-relaxed">
                  Sign in with Google to save your lessons, quiz scores, and projects across devices.
                </p>
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#111714] px-3.5 py-2 text-xs font-medium text-white cursor-pointer hover:bg-[#232D28] whitespace-nowrap"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign in with Google
                </button>
              </div>
            )}
            {syncError && (
              <p className="text-xs text-[#912018] leading-relaxed">{syncError}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-[#EBF0EC] pt-4">
            <div>
              <div className="text-xs text-[#526059]">Lessons Done</div>
              <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-0.5">
                {completedLessonIds.length}/{LESSONS.length}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#526059]">Projects Logged</div>
              <div className="font-display text-2xl font-bold text-[#111714] tabular-nums mt-0.5">
                {entries.length}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 rounded-xl border border-[#DDE3DF] bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#111714]">
            Readiness Across Five Tracks
          </h2>
          <div className="space-y-4">
            {TRACKS.map((t) => {
              const total = LESSONS.filter((l) => l.track === t.id).length;
              const done = LESSONS.filter(
                (l) => l.track === t.id && completedLessonIds.includes(l.id),
              ).length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              return (
                <div key={t.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[#111714]">{t.label}</span>
                    <span className="font-mono text-xs text-[#526059] tabular-nums">
                      {done} / {total} lessons ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EAEFEA] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#386B00] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Add / Edit Project Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#386B00]/40 bg-white p-6 space-y-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#111714]">
              {editingId ? 'Edit Project Entry' : 'Add New Project Entry'}
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-[#526059] hover:text-[#111714] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="md:col-span-1 space-y-1.5 block">
              <span className="text-xs font-medium text-[#111714]">Project Title</span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., CUDA Vector Add Benchmark"
                className="w-full rounded-lg border border-[#DDE3DF] px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[#111714]">Grade Level</span>
              <select
                value={grade}
                onChange={(e) => setGrade(Number(e.target.value) as GradeLevel)}
                className="w-full rounded-lg border border-[#DDE3DF] bg-white px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
              >
                {GRADE_PROFILES.map((p) => (
                  <option key={p.grade} value={p.grade}>
                    Grade {p.grade} — {p.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-medium text-[#111714]">Engineering Track</span>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as TrackId)}
                className="w-full rounded-lg border border-[#DDE3DF] bg-white px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
              >
                {TRACKS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-[#111714]">What you built &amp; measured</span>
            <textarea
              required
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Summarize your baseline, what you optimized or tested, and what you learned."
              className="w-full rounded-lg border border-[#DDE3DF] px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#111714]">Skills practiced (comma-separated)</span>
              <input
                type="text"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="C++, Vectors, Reflection, Profiling"
                className="w-full rounded-lg border border-[#DDE3DF] px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-[#111714]">Reference link (optional)</span>
              <input
                type="url"
                value={referenceUrl}
                onChange={(e) => setReferenceUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-[#DDE3DF] px-3 py-2 text-sm text-[#111714] focus:border-[#386B00] focus:outline-none"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border border-[#DDE3DF] px-4 py-2 text-sm font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#386B00] px-5 py-2 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600]"
            >
              {editingId ? 'Save Changes' : 'Save Project'}
            </button>
          </div>
        </form>
      )}

      {/* Logged Projects List */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#111714]">
          Logged Engineering Projects
        </h2>

        {entries.length === 0 ? (
          <div className="rounded-xl border border-[#DDE3DF] bg-white p-10 text-center space-y-3">
            <p className="text-sm text-[#526059]">
              No projects logged yet. Add your first pixel matrix, ray tracer diagram, or benchmark.
            </p>
            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="rounded-lg bg-[#386B00] px-4 py-2 text-sm font-medium text-white cursor-pointer hover:bg-[#2D5600]"
            >
              Add First Project
            </button>
          </div>
        ) : (
          <div className="divide-y divide-[#DDE3DF] border-t border-b border-[#DDE3DF] bg-white rounded-xl overflow-hidden">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="text-xs text-[#526059] tabular-nums">
                    Grade {entry.grade} · {TRACK_LABEL_MAP[entry.track]} · {entry.completedDate}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#111714]">
                    {entry.title}
                  </h3>
                  <p className="text-sm text-[#526059] leading-relaxed max-w-2xl">
                    {entry.summary}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs text-[#386B00]">
                    {entry.skills.length > 0 && (
                      <span className="text-[#526059]">{entry.skills.join(' · ')}</span>
                    )}
                    {entry.referenceUrl && (
                      <a
                        href={entry.referenceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium hover:underline"
                      >
                        Project Link
                      </a>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(entry)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DF] px-3 py-1.5 text-xs font-medium text-[#111714] cursor-pointer hover:bg-[#F6F8F7]"
                    aria-label={`Edit ${entry.title}`}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDE3DF] px-3 py-1.5 text-xs font-medium text-[#912018] cursor-pointer hover:bg-[#FEF3F2]"
                    aria-label={`Delete ${entry.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
