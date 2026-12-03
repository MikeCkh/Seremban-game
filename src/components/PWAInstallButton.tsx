import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        onClick={install}
        className={
          compact
            ? 'w-full py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0f1712] font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap'
            : 'px-5 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0f1712] font-display font-bold text-sm shadow-lg transition-transform duration-150 active:scale-95 flex items-center gap-2 cursor-pointer whitespace-nowrap'
        }
      >
        <Download className="w-4 h-4 shrink-0" />
        Install Android App
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setShowGuide(true)}
        className={
          compact
            ? 'w-full py-2.5 px-4 rounded-lg bg-[#243329] hover:bg-[#2e4135] border border-emerald-300/25 text-emerald-200 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap'
            : 'px-4 py-3 rounded-lg bg-[#1d2b22]/90 hover:bg-[#26382c] text-emerald-200 border border-emerald-300/30 font-semibold text-sm transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap'
        }
      >
        <Smartphone className="w-4 h-4 shrink-0 text-emerald-300" />
        {isIOS ? 'Install on iOS' : 'Android / APK Install'}
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-md rounded-xl bg-[#1c2820] border-2 border-amber-300/40 p-6 text-left text-amber-50 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-lg text-amber-200">
                  {isIOS ? 'Install on iPhone / iPad' : 'Install on Android / Build APK'}
                </h3>
                <p className="text-xs text-amber-100/75 mt-0.5">
                  Play Seremban Tales fullscreen &amp; 100% offline.
                </p>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                aria-label="Close"
                className="p-1.5 rounded-lg bg-[#243329] hover:bg-[#2e4135] text-amber-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <div className="mt-4 space-y-2 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                <p>1. Open this app directly in Safari.</p>
                <p>2. Tap the <strong>Share</strong> icon in Safari&apos;s toolbar.</p>
                <p>3. Scroll down and tap <strong>Add to Home Screen</strong>.</p>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
                <div className="rounded-lg bg-[#141d17] border border-amber-200/15 p-3">
                  <div className="font-bold text-emerald-300">Fastest: Install on Android Chrome</div>
                  <p className="mt-1 text-xs text-amber-100/80">
                    Open the Shared App URL in Chrome on Android and tap <strong>Menu (⋮) → Install app</strong> (or <strong>Add to Home screen</strong>). It runs offline and fullscreen like a native game.
                  </p>
                </div>
                <div className="rounded-lg bg-[#141d17] border border-amber-200/15 p-3">
                  <div className="font-bold text-amber-300">Generate a Signed .APK File</div>
                  <p className="mt-1 text-xs text-amber-100/80">
                    Paste the Shared App URL into <strong>pwabuilder.com</strong> to package this offline PWA into a signed Android <code>.apk</code>, or export the project locally with Capacitor (<code>npx cap add android &amp;&amp; npm run build &amp;&amp; npx cap sync android</code>) and compile in Android Studio.
                  </p>
                </div>
              </div>
            )}

            <button
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-amber-400 hover:bg-amber-300 py-2.5 text-sm font-display font-bold text-[#18221b] cursor-pointer"
            >
              Got It
            </button>
          </div>
        </div>
      )}
    </>
  );
};
