import { Cpu, Terminal, X, Download } from 'lucide-react';
import { EngineerRole } from '../types';

interface SpecializationPickerModalProps {
  open: boolean;
  mode: 'onboarding' | 'install';
  currentRole: EngineerRole | null;
  isInstallable: boolean;
  isIOS: boolean;
  isInstalled: boolean;
  onSelectRole: (role: EngineerRole) => void;
  onTriggerNativeInstall: () => Promise<boolean>;
  onClose: () => void;
}

export function SpecializationPickerModal({
  open,
  mode,
  currentRole,
  isInstallable,
  isIOS,
  isInstalled,
  onSelectRole,
  onTriggerNativeInstall,
  onClose,
}: SpecializationPickerModalProps) {
  if (!open) return null;

  const handleChoose = async (role: EngineerRole) => {
    onSelectRole(role);
    if (mode === 'install' && isInstallable) {
      await onTriggerNativeInstall();
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="path-chooser-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#DDE3DF] bg-white p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#386B00]">
              {mode === 'install'
                ? 'Install Silicon Path · Choose Your Track'
                : 'Welcome to Silicon Path · Grades 5–12'}
            </p>
            <h2
              id="path-chooser-title"
              className="font-display text-2xl sm:text-3xl font-bold text-[#111714]"
            >
              {mode === 'install'
                ? 'Installing as a Hardware or Software NVIDIA Engineer?'
                : 'Which NVIDIA engineering path fits you best?'}
            </h2>
            <p className="text-sm text-[#526059] leading-relaxed">
              Your Grade 5–12 curriculum, study guides, and capstone projects adapt to your choice. You can switch paths anytime.
            </p>
          </div>
          {currentRole !== null && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="rounded-lg p-1.5 text-[#526059] hover:bg-[#F1F4F2] hover:text-[#111714] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => void handleChoose('hardware')}
            className={`text-left rounded-xl border p-5 cursor-pointer transition-colors flex flex-col justify-between gap-4 ${
              currentRole === 'hardware'
                ? 'border-[#386B00] bg-[#F5F9EE]'
                : 'border-[#DDE3DF] bg-white hover:border-[#386B00]'
            }`}
          >
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D1411] text-[#9AE319]">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#111714]">
                  Hardware NVIDIA Engineer
                </h3>
                <p className="text-sm text-[#526059] leading-relaxed">
                  Design silicon chips, binary logic gates, Verilog RTL, SRAM/HBM memory hierarchies, Tensor Core pipelines, and robotics sensors.
                </p>
              </div>
            </div>
            <div className="text-xs font-medium text-[#386B00] flex items-center justify-between border-t border-[#EBF0EC] pt-3">
              <span>EE / Computer Engineering Focus</span>
              {mode === 'install' && isInstallable && (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={() => void handleChoose('software')}
            className={`text-left rounded-xl border p-5 cursor-pointer transition-colors flex flex-col justify-between gap-4 ${
              currentRole === 'software'
                ? 'border-[#386B00] bg-[#F5F9EE]'
                : 'border-[#DDE3DF] bg-white hover:border-[#386B00]'
            }`}
          >
            <div className="space-y-3">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#0D1411] text-[#9AE319]">
                <Terminal className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="font-display text-lg font-bold text-[#111714]">
                  Software NVIDIA Engineer
                </h3>
                <p className="text-sm text-[#526059] leading-relaxed">
                  Write high-speed C++, CUDA parallel kernels, real-time ray tracing shaders, BVH trees, AI matrix math, and autonomous navigation.
                </p>
              </div>
            </div>
            <div className="text-xs font-medium text-[#386B00] flex items-center justify-between border-t border-[#EBF0EC] pt-3">
              <span>CS / Graphics / CUDA Focus</span>
              {mode === 'install' && isInstallable && (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
            </div>
          </button>
        </div>

        {mode === 'install' && !isInstallable && !isInstalled && (
          <div className="rounded-xl bg-[#F6F8F7] border border-[#DDE3DF] p-4 text-xs leading-relaxed text-[#526059]">
            {isIOS ? (
              <span>
                <strong className="text-[#111714]">Install on iPhone or iPad:</strong> Tap the{' '}
                <strong className="text-[#111714]">Share</strong> button in Safari, then choose{' '}
                <strong className="text-[#111714]">Add to Home Screen</strong>. Selecting a card above saves your engineering track first.
              </span>
            ) : (
              <span>
                <strong className="text-[#111714]">Browser Install Tip:</strong> Pick your Hardware or Software track above, then use your browser address bar install icon or menu (<strong className="text-[#111714]">Install Silicon Path</strong>) to run offline as a standalone app.
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
