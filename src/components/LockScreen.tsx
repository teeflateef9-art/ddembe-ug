import React, { useEffect, useState } from 'react';
import { Delete, Fingerprint } from 'lucide-react';
import {
  clearPinLockout,
  getPinLockoutState,
  hashPin,
  recordFailedPinAttempt,
  verifyBiometricCredential,
  verifyPinMatch,
} from '../lib/security';
import type { Language, SecurityLockState, WeatherAlertState } from '../types/app';

interface LockScreenProps {
  security: SecurityLockState;
  language: Language;
  discreetMode: boolean;
  weather: WeatherAlertState | null;
  onUnlock: () => void;
  onUpgradeSecurity?: (next: SecurityLockState) => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  security,
  language,
  discreetMode,
  weather,
  onUnlock,
  onUpgradeSecurity,
}) => {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState('');
  const [showPinPad, setShowPinPad] = useState(!discreetMode);
  const [now, setNow] = useState(() => new Date());
  const [lockedUntil, setLockedUntil] = useState(() => getPinLockoutState().lockedUntil);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const remainingLockSec = Math.max(0, Math.ceil((lockedUntil - now.getTime()) / 1000));
  const isTemporarilyLocked = remainingLockSec > 0;

  const verifyPin = async (pin: string) => {
    if (isTemporarilyLocked) return;
    if (!security.pinHash || !security.pinSalt) {
      onUnlock();
      return;
    }
    setVerifying(true);
    try {
      const { matched, needsUpgrade } = await verifyPinMatch(
        pin,
        security.pinSalt,
        security.pinHash,
        security.pinAlgo
      );
      if (matched) {
        clearPinLockout();
        setLockedUntil(0);
        if (needsUpgrade && onUpgradeSecurity) {
          const upgradedHash = await hashPin(pin, security.pinSalt);
          onUpgradeSecurity({
            ...security,
            pinHash: upgradedHash,
            pinAlgo: 'pbkdf2-sha256',
          });
        }
        setError('');
        setEntered('');
        onUnlock();
      } else {
        const nextLockout = recordFailedPinAttempt();
        setLockedUntil(nextLockout.lockedUntil);
        setError(
          nextLockout.lockedUntil > Date.now()
            ? language === 'lg'
              ? 'Ogezeeko nnyo. Linda akaseera oddemu.'
              : 'Too many failed attempts. Temporary cooldown active.'
            : language === 'lg'
            ? `Pasiwadi nkyamu (${nextLockout.attempts}). Ddamu ogezeeko.`
            : `Incorrect passcode (attempt ${nextLockout.attempts}). Try again.`
        );
        setEntered('');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleDigit = (digit: string) => {
    if (isTemporarilyLocked || verifying) return;
    setError('');
    if (entered.length >= security.pinLength) return;
    const next = entered + digit;
    setEntered(next);
    if (next.length === security.pinLength) {
      void verifyPin(next);
    }
  };

  const handleBiometric = async () => {
    if (!security.credentialId) return;
    setError('');
    const ok = await verifyBiometricCredential(security.credentialId);
    if (ok) {
      onUnlock();
    } else {
      setError(
        language === 'lg'
          ? 'Ekinkumu oba ffeesi tebikakasiddwa. Kozesa pasiwadi.'
          : 'Biometric verification was cancelled. Enter your passcode.'
      );
    }
  };

  if (discreetMode && !showPinPad) {
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#090C10] text-slate-100 p-8 select-none"
        onDoubleClick={() => setShowPinPad(true)}
      >
        <div className="w-full max-w-sm flex items-center justify-between text-xs text-slate-500">
          <span>{weather?.locationLabel || 'Kampala'}</span>
          <span>{weather?.temperatureC !== null && weather ? `${weather.temperatureC}°C` : '24°C'}</span>
        </div>
        <div className="text-center space-y-2">
          <div className="font-mono text-7xl font-medium tracking-tight tabular-nums text-slate-100">
            {timeStr}
          </div>
          <p className="text-sm text-slate-400">{dateStr}</p>
          <p className="text-xs text-slate-500 pt-2">
            {weather?.conditionText[language] || (language === 'lg' ? 'Obudde bwerufu' : 'Clear skies')}
          </p>
        </div>
        <button
          onClick={() => setShowPinPad(true)}
          className="min-h-[44px] px-6 text-xs text-slate-600 hover:text-slate-300 transition-colors"
          aria-label="Open passcode pad"
        >
          {language === 'lg' ? 'Nyiga okuggulawo' : 'Tap to unlock'}
        </button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-50 dark:bg-[#090C10] text-slate-900 dark:text-slate-100 p-6">
      <div className="w-full max-w-xs space-y-8">
        <div className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 rounded-2xl bg-black border border-slate-200 dark:border-[#26303D] overflow-hidden shadow-lg">
            <img
              src="/assets/aistudio/applogo_19ce975c.webp"
              alt="Ddembe app logo"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex flex-col items-center leading-tight pt-1">
            <h1 className="text-xl font-bold tracking-tight">Ddembe</h1>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">Uganda yaffe</p>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === 'lg' ? 'Yingiza pasiwadi yo okuggulawo' : 'Enter your passcode to unlock'}
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          {Array.from({ length: security.pinLength }).map((_, idx) => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border transition-colors ${
                idx < entered.length
                  ? 'bg-amber-500 border-amber-500'
                  : 'border-slate-300 dark:border-slate-700 bg-transparent'
              }`}
            />
          ))}
        </div>

        {(error || isTemporarilyLocked) && (
          <p className="text-center text-xs font-medium text-red-600 dark:text-red-400 tabular-nums" role="alert">
            {isTemporarilyLocked
              ? language === 'lg'
                ? `Essimu esibiddwa okumala sikonda ${remainingLockSec}.`
                : `Too many wrong attempts — wait ${remainingLockSec}s.`
              : error}
          </p>
        )}

        <div className="grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              onClick={() => handleDigit(digit)}
              disabled={isTemporarilyLocked || verifying}
              className="min-h-[56px] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-xl font-medium tabular-nums hover:bg-slate-100 dark:hover:bg-[#19202A] active:scale-[0.97] disabled:opacity-40 transition"
            >
              {digit}
            </button>
          ))}
          <button
            onClick={handleBiometric}
            disabled={!security.biometricEnabled || !security.credentialId || isTemporarilyLocked}
            className="min-h-[56px] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] flex items-center justify-center text-amber-500 disabled:opacity-30 hover:bg-slate-100 dark:hover:bg-[#19202A] transition"
            aria-label={language === 'lg' ? 'Kozesa ekinkumu' : 'Use biometrics'}
          >
            <Fingerprint className="w-6 h-6" />
          </button>
          <button
            onClick={() => handleDigit('0')}
            disabled={isTemporarilyLocked || verifying}
            className="min-h-[56px] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-xl font-medium tabular-nums hover:bg-slate-100 dark:hover:bg-[#19202A] active:scale-[0.97] disabled:opacity-40 transition"
          >
            0
          </button>
          <button
            onClick={() => setEntered((prev) => prev.slice(0, -1))}
            disabled={isTemporarilyLocked || verifying}
            className="min-h-[56px] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#19202A] disabled:opacity-40 transition"
            aria-label="Backspace"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        {discreetMode && (
          <button
            onClick={() => setShowPinPad(false)}
            className="w-full min-h-[44px] text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            {language === 'lg' ? 'Komawo ku ssaawa' : 'Return to discreet clock'}
          </button>
        )}
      </div>
    </div>
  );
};
