import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  ExternalLink,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { BUILDER_INFO, LEGAL_DISCLAIMER } from '../data/content';
import type { Language } from '../types/app';

interface BuilderLegalSectionProps {
  language: Language;
  variant?: 'card' | 'compact';
}

export const BuilderLegalSection: React.FC<BuilderLegalSectionProps> = ({
  language,
  variant = 'card',
}) => {
  const [expanded, setExpanded] = useState(variant === 'card');

  if (variant === 'compact') {
    return (
      <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/assets/aistudio/applogo_19ce975c.webp"
              alt="Ddembe logo"
              className="w-10 h-10 rounded-xl object-cover bg-black border border-slate-200 dark:border-[#26303D] shrink-0"
            />
            <div className="min-w-0 leading-tight">
              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">Ddembe</p>
              <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                Uganda yaffe
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                {language === 'lg' ? 'Yakolebwa' : 'Built by'}{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {BUILDER_INFO.name}
                </span>{' '}
                · <span className="font-mono tabular-nums">{BUILDER_INFO.phoneDisplay}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href={BUILDER_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-semibold text-xs flex items-center gap-1.5 transition whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp {BUILDER_INFO.name}
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition whitespace-nowrap"
              aria-expanded={expanded}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              {language === 'lg' ? 'Okumanyisa kw’amateeka' : 'Legal disclaimer'}
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="pt-4 border-t border-slate-100 dark:border-[#1E2733] space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              {LEGAL_DISCLAIMER.heading[language]}
            </p>
            {LEGAL_DISCLAIMER.paragraphs.map((item, idx) => (
              <p key={idx}>{item[language]}</p>
            ))}
            <p className="text-[11px] text-slate-500 dark:text-slate-500 pt-1">
              {LEGAL_DISCLAIMER.lastVerified[language]}
            </p>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      id="about-builder-legal"
      className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-[#1E2733]">
        <div className="flex items-center gap-3.5">
          <img
            src="/assets/aistudio/applogo_19ce975c.webp"
            alt="Ddembe app logo"
            className="w-12 h-12 rounded-2xl object-cover bg-black border border-slate-200 dark:border-[#26303D] shrink-0"
          />
          <div className="leading-tight space-y-0.5">
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Ddembe
            </h2>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Uganda yaffe
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
              {language === 'lg' ? 'Yakolebwa ne okukuumibwa' : 'Independent civic app built by'}{' '}
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {BUILDER_INFO.name}
              </span>{' '}
              · <span className="font-mono tabular-nums">{BUILDER_INFO.phoneDisplay}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={BUILDER_INFO.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white font-semibold text-xs flex items-center gap-2 transition whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            {language === 'lg'
              ? `Weereza ${BUILDER_INFO.name} ku WhatsApp`
              : `Chat with ${BUILDER_INFO.name} on WhatsApp`}
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </a>
          <a
            href={`tel:${BUILDER_INFO.phoneIntl}`}
            className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 transition whitespace-nowrap"
          >
            <Phone className="w-3.5 h-3.5 text-amber-500" />
            {BUILDER_INFO.phoneDisplay}
          </a>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {LEGAL_DISCLAIMER.heading[language]}
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          {LEGAL_DISCLAIMER.paragraphs.map((item, idx) => (
            <p
              key={idx}
              className="rounded-xl border border-slate-100 dark:border-[#1E2733] bg-slate-50/70 dark:bg-[#090C10]/60 p-3.5"
            >
              {item[language]}
            </p>
          ))}
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-500 pt-1">
          {LEGAL_DISCLAIMER.lastVerified[language]} ·{' '}
          {language === 'lg'
            ? `Okuteesa oba okutereeza data: WhatsApp ${BUILDER_INFO.name} ku ${BUILDER_INFO.phoneDisplay}.`
            : `Feedback, corrections, or updates: WhatsApp ${BUILDER_INFO.name} on ${BUILDER_INFO.phoneDisplay}.`}
        </p>
      </div>
    </section>
  );
};
