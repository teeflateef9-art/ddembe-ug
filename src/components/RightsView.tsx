import React, { useEffect, useState } from 'react';
import {
  Check,
  RotateCcw,
  Share2,
  Square,
  Volume2,
} from 'lucide-react';
import { RIGHTS_SCENARIOS } from '../data/content';
import { speakText, stopSpeaking } from '../lib/speech';
import type { Language } from '../types/app';

interface RightsViewProps {
  language: Language;
  selectedScenarioId: string;
  onSelectScenario: (id: string) => void;
  completedSteps: string[];
  onToggleStep: (stepId: string) => void;
  onResetScenario: (scenarioId: string) => void;
  onOpenShare: () => void;
  speechRate: number;
}

export const RightsView: React.FC<RightsViewProps> = ({
  language,
  selectedScenarioId,
  onSelectScenario,
  completedSteps,
  onToggleStep,
  onResetScenario,
  onOpenShare,
  speechRate,
}) => {
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const activeScenario =
    RIGHTS_SCENARIOS.find((s) => s.id === selectedScenarioId) || RIGHTS_SCENARIOS[0];

  const scenarioCompleted = activeScenario.checklist.filter((item) =>
    completedSteps.includes(item.id)
  ).length;
  const totalStepsAll = RIGHTS_SCENARIOS.reduce((sum, s) => sum + s.checklist.length, 0);

  const handleToggleSpeak = () => {
    if (speakingId === activeScenario.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const text = [
      activeScenario.title[language],
      activeScenario.summary[language],
      language === 'lg' ? 'By’osobola okwogera:' : 'What to say:',
      ...activeScenario.sayThis.map((p) => p[language]),
      language === 'lg' ? 'Eby’okukola:' : 'Checklist:',
      ...activeScenario.checklist.map((c, idx) => `${idx + 1}. ${c.text[language]}`),
    ].join('. ');
    setSpeakingId(activeScenario.id);
    speakText(text, language, speechRate, () => setSpeakingId(null));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'lg' ? 'Manya eddembe lyo' : 'Know Your Rights'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {language === 'lg'
              ? 'Amagezi n’eby’okukola mu buli mbeera ya poliisi oba obukuumi.'
              : 'Interactive scenarios and step-by-step checklists available fully offline.'}
            {' · '}
            <span className="tabular-nums font-mono">
              {completedSteps.length}/{totalStepsAll}
            </span>
          </p>
        </div>
        <button
          onClick={onOpenShare}
          className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] hover:border-amber-500/50 text-sm font-medium flex items-center gap-2 self-start sm:self-auto whitespace-nowrap"
        >
          <Share2 className="w-4 h-4 text-amber-500" />
          {language === 'lg' ? 'Gabana okwetegeka' : 'Share progress'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Selector Column */}
        <aside className="lg:col-span-4 flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0">
          {RIGHTS_SCENARIOS.map((scenario) => {
            const done = scenario.checklist.filter((c) => completedSteps.includes(c.id)).length;
            const isActive = scenario.id === activeScenario.id;
            return (
              <button
                key={scenario.id}
                onClick={() => {
                  stopSpeaking();
                  setSpeakingId(null);
                  onSelectScenario(scenario.id);
                }}
                className={`text-left shrink-0 lg:shrink min-w-[210px] lg:min-w-0 rounded-2xl border p-4 transition-colors ${
                  isActive
                    ? 'border-amber-500 bg-amber-500/10 text-slate-900 dark:text-slate-100'
                    : 'border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{scenario.number}</span>
                  <span className="font-mono tabular-nums">
                    {done}/{scenario.checklist.length}
                  </span>
                </div>
                <p className="font-semibold text-sm mt-1 truncate">{scenario.title[language]}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {scenario.articles.join(' · ')}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Active Scenario Detail Panel */}
        <article className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100 dark:border-[#1E2733]">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                {activeScenario.number} · {activeScenario.articles.join(' · ')}
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                {activeScenario.title[language]}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeScenario.summary[language]}
              </p>
            </div>
            <button
              onClick={handleToggleSpeak}
              className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                speakingId === activeScenario.id
                  ? 'border-amber-500 bg-amber-500 text-slate-950'
                  : 'border-slate-200 dark:border-[#1E2733] text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#19202A]'
              }`}
            >
              {speakingId === activeScenario.id ? (
                <>
                  <Square className="w-4 h-4 fill-current" />
                  {language === 'lg' ? 'Yimiriza' : 'Stop audio'}
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-amber-500" />
                  {language === 'lg' ? 'Soma mu ddoboozi' : 'Read aloud'}
                </>
              )}
            </button>
          </div>

          {/* Step-by-Step Interactive Checklist */}
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {language === 'lg' ? 'Eby’okukola ebikulu' : 'Step-by-Step Checklist'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {scenarioCompleted} / {activeScenario.checklist.length}{' '}
                  {language === 'lg' ? 'ebikolebwa' : 'completed'}
                </p>
              </div>
              {scenarioCompleted > 0 && (
                <button
                  onClick={() => onResetScenario(activeScenario.id)}
                  className="min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {language === 'lg' ? 'Ddamu' : 'Reset'}
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-100 dark:divide-[#1E2733] border-y border-slate-100 dark:border-[#1E2733]">
              {activeScenario.checklist.map((item, idx) => {
                const checked = completedSteps.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => onToggleStep(item.id)}
                    className="w-full min-h-[56px] py-3.5 flex items-start gap-3.5 text-left hover:bg-slate-50 dark:hover:bg-[#161C25] px-2 -mx-2 rounded-lg transition-colors"
                  >
                    <span
                      className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        checked
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {checked && <Check className="w-4 h-4 stroke-[2.5]" />}
                    </span>
                    <span className="flex-1 text-sm leading-relaxed">
                      <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span
                        className={
                          checked
                            ? 'text-slate-400 dark:text-slate-500 line-through'
                            : 'text-slate-800 dark:text-slate-100'
                        }
                      >
                        {item.text[language]}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Exact Words to Say & Things to Avoid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                {language === 'lg' ? 'By’osobola okwogera' : 'What to say calmly'}
              </h3>
              <ul className="space-y-3">
                {activeScenario.sayThis.map((phrase, idx) => (
                  <li
                    key={idx}
                    className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed pb-3 border-b border-slate-100 dark:border-[#1E2733] last:border-b-0"
                  >
                    <p>{phrase[language]}</p>
                    <button
                      onClick={() => speakText(phrase[language], language, speechRate)}
                      className="mt-1.5 inline-flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400 hover:underline"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      {language === 'lg' ? 'Wuliriza' : 'Speak'}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">
                {language === 'lg' ? 'Eby’okwewala' : 'What to avoid'}
              </h3>
              <ul className="space-y-3">
                {activeScenario.doNotDo.map((rule, idx) => (
                  <li
                    key={idx}
                    className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed pb-3 border-b border-slate-100 dark:border-[#1E2733] last:border-b-0"
                  >
                    {rule[language]}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
};
