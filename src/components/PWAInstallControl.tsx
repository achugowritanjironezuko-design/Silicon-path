import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  isInstalled: boolean;
  onClick: () => void;
}

export function PWAInstallButton({ isInstalled, onClick }: PWAInstallButtonProps) {
  if (isInstalled) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg border border-[#DDE3DF] bg-white px-4 py-3 text-sm font-medium text-[#111714] cursor-pointer transition-colors hover:bg-[#F1F4F2] whitespace-nowrap"
    >
      <Download className="h-4 w-4 text-[#386B00]" aria-hidden="true" />
      Install App
    </button>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-[#111714] border border-[#386B00] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#9AE319]" aria-hidden="true" />
      <span>Offline Mode — Cached curriculum &amp; labs active</span>
    </div>
  );
}
