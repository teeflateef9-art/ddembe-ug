import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock, Phone, RotateCcw } from 'lucide-react';
import type { Language } from '../types/app';

const STORAGE_KEY = 'ddembe_arrest_started_at_v1';
const LIMIT_MS = 48 * 60 * 60 * 1000;

interface DetentionTimerProps {
  language: Language;
}

export const DetentionTimer: React.FC<DetentionTimerProps> = ({ language }) => {
  const [startedAt, setStartedAt] = useState<number | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  });
  const [now, setNow] = useState(() => Date.now());
  const [customNote, setCustomNote] = useState('');

  useEffect(() => {
    if (!startedAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [startedAt]);

  const handleStart = () => {
    const ts = Date.now();
    setStartedAt(ts);
    setNow(ts);
    localStorage.setItem(STORAGE_KEY, String(ts));
  };

  const handleReset = () => {
    setStartedAt(null);
    setCustomNote('');
    localStorage.removeItem(STORAGE_KEY);
  };

  const elapsed = startedAt ? Math.max(0, now - startedAt) : 0;
  const remaining = LIMIT_MS - elapsed;
  const isOverdue = startedAt !== null && remaining <= 0;
  const displayMs = Math.abs(remaining);
  const hours = Math.floor(displayMs / 3600000);
  const mins = Math.floor((displayMs % 3600000) / 60000);
  const secs = Math.floor((displayMs % 60000) / 1000);
  const formatted = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const pct = startedAt ? Math.min(100, Math.round((elapsed / LIMIT_MS) * 100)) : 0;
  const deadlineStr = startedAt ? new Date(startedAt + LIMIT_MS).toLocaleString() : '';

  return (
    <section
      className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
        isOverdue
          ? 'border-red-500/60 bg-red-500/10'
          : startedAt
          ? 'border-amber-500/40 bg-amber-500/5'
          : 'border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D]'
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-600 dark:text-amber-400">
            {isOverdue ? (
              <AlertTriangle className="w-4 h-4 text-red-500" />
            ) : (
              <Clock className="w-4 h-4" />
            )}
            <span className={isOverdue ? 'text-red-500' : ''}>
              {language === 'lg'
                ? 'Article 23(4) · Essaawa 48 z’Okusibibwa'
                : 'Article 23(4) · 48-Hour Constitutional Rule'}
            </span>
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {startedAt
              ? isOverdue
                ? language === 'lg'
                  ? 'Essaawa 48 ziweddeko — okusibibwa kumenya mateeka!'
                  : '48-hour limit exceeded — act lawfully now'
                : language === 'lg'
                ? 'Okubala essaawa 48 z’omu Ssemateeka kukola'
                : 'Detention countdown active'
              : language === 'lg'
              ? 'Ekibala Essaawa 48 z’Okukwatibwa'
              : '48-Hour Arrest & Detention Timer'}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {startedAt
              ? isOverdue
                ? language === 'lg'
                  ? 'Kuba UHRC (0800 100 766) oba ULS (0800 355 355) okusaba ekiragiro kya Habeas Corpus.'
                  : 'Under Article 23(4) & 44, notify family/lawyer to file for immediate release or habeas corpus.'
                : language === 'lg'
                ? `Alina okutwalibwa mu kkooti nga tannayita: ${deadlineStr}`
                : `Must be brought before a court of law by: ${deadlineStr}`
              : language === 'lg'
              ? 'Tandika ekibala kino ng’omuntu akwatiddwa okukuuma essaawa entuufu.'
              : 'Start this timer if you or someone with you is arrested to track the exact constitutional 48-hour court deadline.'}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 shrink-0">
          <div className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
            {isOverdue ? `+${formatted}` : formatted}
          </div>

          {!startedAt ? (
            <button
              onClick={handleStart}
              className="min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] text-slate-950 font-semibold text-sm transition whitespace-nowrap"
            >
              {language === 'lg' ? 'Tandika kati' : 'Start 48h timer'}
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {isOverdue && (
                <a
                  href="tel:0800100766"
                  className="min-h-[44px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Phone className="w-3.5 h-3.5" />
                  UHRC · 0800 100 766
                </a>
              )}
              <button
                onClick={handleReset}
                className="min-h-[44px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-[#19202A] text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {language === 'lg' ? 'Zaawo' : 'Reset'}
              </button>
            </div>
          )}
        </div>
      </div>

      {startedAt && (
        <div className="mt-4 space-y-2.5">
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all ${isOverdue ? 'bg-red-500' : 'bg-amber-500'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder={
              language === 'lg'
                ? 'Wandiika erinnya lya poliisi oba SD Reference...'
                : 'Optional note: police station name, arresting officer, or SD reference...'
            }
            className="w-full min-h-[40px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#090C10] text-xs"
          />
        </div>
      )}
    </section>
  );
};
