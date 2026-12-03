import React from 'react';
import { Home, Play, Radio, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';

interface PauseModalProps {
  muted: boolean;
  radioOn: boolean;
  onResume: () => void;
  onToggleMute: () => void;
  onToggleRadio: () => void;
  onReturnTitle: () => void;
  onResetSave: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  muted,
  radioOn,
  onResume,
  onToggleMute,
  onToggleRadio,
  onReturnTitle,
  onResetSave,
}) => {
  return (
    <div className="fixed inset-0 z-40 bg-black/65 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-md bg-[#1c2820] border-2 border-amber-300/40 rounded-xl shadow-2xl p-4 sm:p-6 text-amber-50 max-h-[92dvh] overflow-y-auto">
        <h2 className="font-display font-bold text-2xl text-amber-200 text-center">
          Take a Breather
        </h2>
        <p className="text-xs text-amber-100/75 text-center mt-1">
          Your progress in Seremban is saved automatically offline.
        </p>

        <div className="mt-6 space-y-2.5">
          <button
            onClick={onResume}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-400 hover:bg-amber-300 text-[#18221b] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4" />
            Resume Stroll
          </button>

          <button
            onClick={onToggleRadio}
            className="w-full py-2.5 px-4 rounded-lg bg-[#243329] hover:bg-[#2e4135] border border-amber-200/15 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Radio className="w-4 h-4 text-amber-300" />
            {radioOn ? 'Pause Seremban Lo-Fi Music' : 'Play Seremban Lo-Fi Music'}
          </button>

          <button
            onClick={onToggleMute}
            className="w-full py-2.5 px-4 rounded-lg bg-[#243329] hover:bg-[#2e4135] border border-amber-200/15 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-300" />
                Sound Effects: Muted
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-300" />
                Sound Effects: On
              </>
            )}
          </button>

          <PWAInstallButton compact />

          <button
            onClick={onReturnTitle}
            className="w-full py-2.5 px-4 rounded-lg bg-[#243329] hover:bg-[#2e4135] border border-amber-200/15 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Home className="w-4 h-4 text-amber-200" />
            Return to Title Screen
          </button>

          <button
            onClick={onResetSave}
            className="w-full py-2 px-4 rounded-lg text-rose-300/85 hover:text-rose-200 hover:bg-rose-950/30 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer mt-2"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Save Data
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-amber-200/15 text-xs text-amber-100/70 space-y-1">
          <div>Move: WASD or Arrow Keys</div>
          <div>Interact / Fish / Enter Doors: E or Space</div>
          <div>Shortcuts: M (Map) · B (Bag) · J (Journal) · Esc (Pause)</div>
        </div>
      </div>
    </div>
  );
};
