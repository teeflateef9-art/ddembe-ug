import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Language } from '../types/app';

interface InstallBannerProps {
  language: Language;
}

export const InstallBanner: React.FC<InstallBannerProps> = ({ language }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-black border border-slate-200 dark:border-[#26303D] overflow-hidden shrink-0">
          <img
            src="/assets/aistudio/applogo_19ce975c.webp"
            alt="Ddembe app logo"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-0.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-amber-500" />
            {language === 'lg'
              ? 'Wanula Ddembe ku buli ssimu oba kompyuta'
              : 'Install Ddembe on any device'}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'lg'
              ? 'Ekola ku Android, iPhone, Windows ne Mac — ne bwe wataba yintaneeti.'
              : 'Works offline on Android, iPhone/iPad, Windows, Mac, and ChromeOS.'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isInstallable ? (
          <button
            onClick={() => void install()}
            className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-semibold text-xs flex items-center gap-2 transition whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {language === 'lg' ? 'Wanula app kati' : 'Install App'}
          </button>
        ) : (
          <button
            onClick={() => setShowGuide((prev) => !prev)}
            className="min-h-[44px] px-4 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-300 font-semibold text-xs flex items-center gap-2 transition whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {isIOS
              ? language === 'lg'
                ? 'Teeka ku iPhone'
                : 'Install on iOS'
              : language === 'lg'
              ? 'Engeri y’okuwanula'
              : 'How to install'}
          </button>
        )}
      </div>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/applogo_19ce975c.webp"
                  alt="Ddembe app logo"
                  className="w-10 h-10 rounded-xl object-cover bg-black border border-slate-200 dark:border-[#26303D] shrink-0"
                />
                <div className="leading-tight">
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Ddembe</h3>
                  <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Uganda yaffe
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuide(false)}
                className="min-h-[36px] min-w-[36px] rounded-lg border border-slate-200 dark:border-[#1E2733] flex items-center justify-center"
                aria-label="Close install guide"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg'
                ? 'Teetaaga App Store oba Play Store. Ekola awatali yintaneeti.'
                : 'No app store required. Works offline after installing.'}
            </p>
            <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              {language === 'lg' ? (
                <>
                  <p>
                    <strong>iPhone / iPad (Safari):</strong> Nyiga ku kabonero ka <strong>Share</strong>, oluvannyuma olonde <strong>Add to Home Screen</strong>.
                  </p>
                  <p>
                    <strong>Android (Chrome / Edge):</strong> Nyiga ku <strong>⋮ menu</strong>, olonde <strong>Install app</strong> oba <strong>Add to Home screen</strong>.
                  </p>
                  <p>
                    <strong>Windows / Mac / Desktop:</strong> Nyiga ku <strong>Install icon</strong> mu ndagiriro ya browser okozese Ddembe nga app eyetongodde.
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share</strong> icon, then select <strong>Add to Home Screen</strong>.
                  </p>
                  <p>
                    <strong>Android (Chrome / Edge):</strong> Tap the <strong>⋮ menu</strong>, then choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </p>
                  <p>
                    <strong>Windows / Mac / Desktop:</strong> Click the <strong>Install icon</strong> in the browser address bar to use Ddembe as a standalone offline app.
                  </p>
                </>
              )}
            </div>
            <button
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
            >
              {language === 'lg' ? 'Kitegeddwa' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
