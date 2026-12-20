import { AppView } from '../types';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onContinue: () => void;
  activeGrade: number;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'roadmap', label: 'Roadmap' },
  { id: 'simulations', label: 'Simulations' },
  { id: 'lessons', label: 'Lessons' },
  { id: 'portfolio', label: 'Portfolio' },
];

export function Header({ activeView, onNavigate, onContinue, activeGrade }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[#DDE3DF] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate('roadmap')}
          className="font-display text-lg font-bold tracking-tight text-[#111714] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#386B00] focus-visible:outline-offset-4"
        >
          Silicon Path
        </button>

        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-[#386B00] focus-visible:outline-offset-4 ${
                  isActive
                    ? 'text-[#111714]'
                    : 'text-[#526059] hover:text-[#111714]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#386B00]"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onContinue}
            className="rounded-lg bg-[#386B00] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:bg-[#2D5600] focus-visible:outline-2 focus-visible:outline-[#386B00] focus-visible:outline-offset-2"
          >
            Open Grade {activeGrade}
          </button>
        </div>
      </div>

      {/* Mobile navigation strip — compact single row */}
      <nav
        className="flex md:hidden items-center justify-between gap-2 border-t border-[#EBF0EC] px-4 py-2 overflow-x-auto"
        aria-label="Mobile navigation"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'bg-[#EAF2DF] text-[#2D5600]'
                  : 'text-[#526059] hover:text-[#111714]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
