import { useCallback, useState } from 'react';
import { Header } from './components/Header';
import { LessonsView } from './components/LessonsView';
import { OfflineIndicator } from './components/PWAInstallControl';
import { PortfolioView } from './components/PortfolioView';
import { RoadmapHome } from './components/RoadmapHome';
import { SimulationsView } from './components/SimulationsView';
import { SpecializationPickerModal } from './components/SpecializationPickerModal';
import { useProgressStore } from './hooks/useProgressStore';
import { usePWAInstall } from './hooks/usePWAInstall';
import { AppView, GradeLevel, SimulationId } from './types';

export default function App() {
  const {
    state,
    user,
    syncing,
    syncError,
    signInWithGoogle,
    signOut,
    setSpecialization,
    setActiveGrade,
    toggleLessonComplete,
    recordQuizAnswer,
    markSimulationExplored,
    addPortfolioEntry,
    updatePortfolioEntry,
    deletePortfolioEntry,
    setStudentName,
  } = useProgressStore();

  const [activeView, setActiveView] = useState<AppView>('roadmap');
  const [activeSim, setActiveSim] = useState<SimulationId>('parallelism');
  const [pickerMode, setPickerMode] = useState<'onboarding' | 'install' | null>(null);

  const handleInstalled = useCallback(() => {
    setPickerMode('install');
  }, []);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall(handleInstalled);

  const isPickerOpen = state.specialization === null || pickerMode !== null;
  const effectiveMode: 'onboarding' | 'install' =
    pickerMode ?? 'onboarding';

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openGradeLessons = (grade: GradeLevel) => {
    setActiveGrade(grade);
    setActiveView('lessons');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openSimulation = (simId: SimulationId) => {
    setActiveSim(simId);
    setActiveView('simulations');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8F7] text-[#111714]">
      <Header
        activeView={activeView}
        activeGrade={state.activeGrade}
        onNavigate={navigate}
        onContinue={() => openGradeLessons(state.activeGrade)}
      />

      <main className="flex-1">
        {activeView === 'roadmap' && (
          <RoadmapHome
            specialization={state.specialization}
            activeGrade={state.activeGrade}
            completedLessonIds={state.completedLessonIds}
            exploredSimulations={state.exploredSimulations}
            portfolioCount={state.portfolioEntries.length}
            isInstalled={isInstalled}
            onSelectRole={setSpecialization}
            onOpenInstallPrompt={() => setPickerMode('install')}
            onSelectGrade={setActiveGrade}
            onOpenGradeLessons={openGradeLessons}
            onOpenSimulation={openSimulation}
            onNavigate={navigate}
          />
        )}

        {activeView === 'simulations' && (
          <SimulationsView
            activeSim={activeSim}
            exploredSimulations={state.exploredSimulations}
            quizScores={state.quizScores}
            onSelectSim={setActiveSim}
            onMarkExplored={markSimulationExplored}
            onRecordQuiz={recordQuizAnswer}
          />
        )}

        {activeView === 'lessons' && (
          <LessonsView
            specialization={state.specialization}
            activeGrade={state.activeGrade}
            completedLessonIds={state.completedLessonIds}
            quizScores={state.quizScores}
            onSelectGrade={setActiveGrade}
            onToggleComplete={toggleLessonComplete}
            onRecordQuiz={recordQuizAnswer}
            onOpenSimulation={openSimulation}
          />
        )}

        {activeView === 'portfolio' && (
          <PortfolioView
            studentName={state.studentName}
            completedLessonIds={state.completedLessonIds}
            entries={state.portfolioEntries}
            user={user}
            syncing={syncing}
            syncError={syncError}
            onSignIn={() => void signInWithGoogle()}
            onSignOut={() => void signOut()}
            onUpdateName={setStudentName}
            onAddEntry={addPortfolioEntry}
            onUpdateEntry={updatePortfolioEntry}
            onDeleteEntry={deletePortfolioEntry}
          />
        )}
      </main>

      <footer className="border-t border-[#DDE3DF] bg-white mt-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#526059]">
          <div>
            <span className="font-display font-semibold text-[#111714]">Silicon Path</span>
            <span className="mx-2" aria-hidden="true">·</span>
            <span>
              {state.specialization === 'hardware'
                ? 'Hardware NVIDIA Engineer Track'
                : state.specialization === 'software'
                ? 'Software NVIDIA Engineer Track'
                : 'Independent student roadmap for future NVIDIA engineers.'}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 shrink-0">
            <button type="button" onClick={() => navigate('roadmap')} className="hover:text-[#111714] cursor-pointer">
              Roadmap
            </button>
            <button type="button" onClick={() => navigate('simulations')} className="hover:text-[#111714] cursor-pointer">
              Simulations
            </button>
            <button type="button" onClick={() => navigate('portfolio')} className="hover:text-[#111714] cursor-pointer">
              Portfolio
            </button>
            <button
              type="button"
              onClick={() => setPickerMode('onboarding')}
              className="hover:text-[#111714] cursor-pointer whitespace-nowrap"
            >
              Switch Path
            </button>
            {!isInstalled && (
              <button
                type="button"
                onClick={() => setPickerMode('install')}
                className="font-medium text-[#386B00] hover:underline cursor-pointer whitespace-nowrap"
              >
                Install App
              </button>
            )}
            <button
              type="button"
              onClick={() => void (user ? signOut() : signInWithGoogle())}
              className="font-medium text-[#386B00] hover:underline cursor-pointer whitespace-nowrap"
            >
              {user ? 'Sign out' : 'Sign in'}
            </button>
          </div>
        </div>
      </footer>

      <SpecializationPickerModal
        open={isPickerOpen}
        mode={effectiveMode}
        currentRole={state.specialization}
        isInstallable={isInstallable}
        isIOS={isIOS}
        isInstalled={isInstalled}
        onSelectRole={setSpecialization}
        onTriggerNativeInstall={install}
        onClose={() => setPickerMode(null)}
      />

      <OfflineIndicator />
    </div>
  );
}
