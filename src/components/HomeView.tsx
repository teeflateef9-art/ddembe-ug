import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CloudRain,
  Mic,
  MicOff,
  Phone,
  Scale,
  Share2,
  ShieldAlert,
  Volume2,
} from 'lucide-react';
import { RIGHTS_SCENARIOS, UI_COPY } from '../data/content';
import { speakText } from '../lib/speech';
import { DetentionTimer } from './DetentionTimer';
import { InstallBanner } from './InstallBanner';
import { BuilderLegalSection } from './BuilderLegalSection';
import type {
  AppTab,
  Language,
  WeatherAlertState,
} from '../types/app';

interface HomeViewProps {
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  onTriggerSos: (trigger: 'button' | 'voice' | 'test') => void;
  onNavigate: (tab: AppTab, scenarioId?: string) => void;
  onOpenShare: () => void;
  completedCount: number;
  totalChecklistCount: number;
  contactsCount: number;
  recordingsCount: number;
  bookmarkedCount: number;
  weather: WeatherAlertState | null;
  voiceListening: boolean;
  voiceSupported: boolean;
  onToggleVoice: () => void;
  speechRate: number;
  isOnline: boolean;
}

export const HomeView: React.FC<HomeViewProps> = ({
  language,
  onSelectLanguage,
  onTriggerSos,
  onNavigate,
  onOpenShare,
  completedCount,
  totalChecklistCount,
  contactsCount,
  recordingsCount,
  bookmarkedCount,
  weather,
  voiceListening,
  voiceSupported,
  onToggleVoice,
  speechRate,
  isOnline,
}) => {
  const readinessPct =
    totalChecklistCount > 0 ? Math.round((completedCount / totalChecklistCount) * 100) : 0;
  const ringRadius = 18;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - readinessPct / 100);

  const handleReadBriefing = () => {
    const text =
      language === 'lg'
        ? 'Bw’oyimirizibwa poliisi, kakkana era olage emikono gyo. Buuza oba osobola okugenda oba okwatibwa. Okusinziira ku Nnyingo 23 eya Ssemateeka wa Uganda, balina okukubuulira ensonga mu lulimi lw’otegeera, okukukkiriza okuyita munnamateeka n’ab’omu maka, n’okukutwala mu kkooti mu ssaawa 48. Kuba 0800 355 355 ku bweereere okufuna obuyambi bw’amateeka.'
        : 'If stopped by law enforcement, stay calm and keep your hands visible. Politely ask whether you are free to leave or under arrest. Under Article 23 of the Constitution of Uganda, you must be informed of the reason in a language you understand, allowed to contact family and a lawyer, and brought to court within 48 hours. Dial 0800 355 355 toll-free for legal aid.';
    speakText(text, language, speechRate);
  };

  return (
    <div className="space-y-8">
      {/* Primary Hero Anchor with Kampala dusk photography */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-[#1E2733] bg-[#0F141B] text-slate-100">
        <img
          src="/src/assets/images/kampala_dusk_safety_1797857564359.jpg"
          alt="Kampala skyline at dusk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090C10]/95 via-[#090C10]/80 to-[#090C10]/40" />

        <div className="relative z-10 p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {/* Functional EN / LG Language Switch */}
              <div className="inline-flex items-center p-1 rounded-xl bg-white/10 backdrop-blur-sm border border-white/10">
                <button
                  onClick={() => onSelectLanguage('en')}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === 'en' ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  onClick={() => onSelectLanguage('lg')}
                  className={`min-h-[36px] px-3.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    language === 'lg' ? 'bg-amber-500 text-slate-950' : 'text-slate-200 hover:text-white'
                  }`}
                >
                  Luganda
                </button>
              </div>
              <span className="text-xs text-slate-300">
                {isOnline
                  ? language === 'lg'
                    ? 'Ebikuumiddwa ku ssimu ne ku cloud'
                    : 'Offline-ready · Cloud backup active'
                  : language === 'lg'
                  ? 'Okola awatali yintaneeti'
                  : 'Offline mode · Local vault active'}
              </span>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <img
                src="/assets/aistudio/applogo_19ce975c.webp"
                alt="Ddembe app logo"
                className="w-12 h-12 rounded-xl object-cover bg-black border border-white/15 shrink-0 shadow-lg"
              />
              <div className="flex flex-col leading-tight">
                <span className="text-lg font-bold tracking-tight text-white">Ddembe</span>
                <span className="text-xs font-semibold text-amber-400">Uganda yaffe</span>
              </div>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] max-w-2xl [text-wrap:balance]">
              {language === 'lg'
                ? 'Manya eddembe lyo. Kuuma obulamu bwo.'
                : 'Know your rights. Protect yourself calmly.'}
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              {language === 'lg'
                ? 'Ekitabo ky’eddembe n’obukuumi eky’omu Luganda ne Lungereza. Ssemateeka wa Uganda, okukwata amaloboozi, nnamba za Legal Aid, ne SOS ey’amangu.'
                : 'Bilingual English and Luganda guide to law enforcement stops, the Constitution of Uganda, discreet audio evidence, toll-free legal aid, and instant SOS alerts.'}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleReadBriefing}
                className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-medium text-white flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4 text-amber-400" />
                {language === 'lg' ? 'Wuliriza eddembe' : 'Listen hands-free'}
              </button>
              {voiceSupported && (
                <button
                  onClick={onToggleVoice}
                  className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium flex items-center gap-2 transition-colors whitespace-nowrap ${
                    voiceListening
                      ? 'bg-red-500/20 border-red-400/60 text-red-100'
                      : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                  }`}
                >
                  {voiceListening ? <Mic className="w-4 h-4 text-red-400" /> : <MicOff className="w-4 h-4" />}
                  {voiceListening
                    ? language === 'lg'
                      ? 'Eddoboozi liwuliriza'
                      : 'Voice SOS listening'
                    : language === 'lg'
                    ? 'Teekako Voice SOS'
                    : 'Enable Voice SOS'}
                </button>
              )}
            </div>
          </div>

          {/* Dominant One-Tap Panic / SOS Action */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-end gap-3">
            <button
              onClick={() => onTriggerSos('button')}
              className="w-full max-w-[240px] min-h-[164px] rounded-3xl bg-red-600 hover:bg-red-500 active:scale-[0.98] text-white border border-red-400/40 shadow-2xl shadow-red-950/60 flex flex-col items-center justify-center gap-2.5 transition"
            >
              <ShieldAlert className="w-11 h-11" />
              <span className="text-xl font-semibold tracking-tight">{UI_COPY.sos.buttonLabel[language]}</span>
              <span className="text-xs text-red-100/90 px-4 text-center">
                {UI_COPY.sos.holdHint[language]}
              </span>
            </button>
            <div className="flex items-center gap-3 text-xs text-slate-300">
              <a
                href="tel:0800355355"
                className="underline decoration-amber-400/60 underline-offset-4 hover:text-amber-300 whitespace-nowrap"
              >
                Legal Aid: 0800 355 355
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="tel:999"
                className="underline decoration-slate-400/60 underline-offset-4 hover:text-white whitespace-nowrap"
              >
                {language === 'lg' ? 'Poliisi' : 'Police'}: 999
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Quick Status & Emergency Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <a
          href="tel:0800355355"
          className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Legal Aid (Bweereere)' : 'Legal Aid Toll-Free'}
            </span>
            <Phone className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              0800 355 355
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Uganda Law Society</p>
          </div>
        </a>

        <button
          onClick={() => onNavigate('record')}
          className="text-left rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Amaloboozi agaterekeddwa' : 'Audio Recordings'}
            </span>
            <Mic className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {recordingsCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg' ? 'Kuba okutandika okukwata' : 'Tap to record evidence'}
            </p>
          </div>
        </button>

        <button
          onClick={() => onNavigate('contacts')}
          className="text-left rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Abantu ab’amangu' : 'Trusted Contacts'}
            </span>
            <ShieldAlert className="w-4 h-4 text-amber-500" />
          </div>
          <div>
            <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {contactsCount}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg' ? 'Tegeka ab’omu maka' : 'Alerted during SOS'}
            </p>
          </div>
        </button>

        <button
          onClick={onOpenShare}
          className="text-left rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-3"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Okwetegeka kwo' : 'Safety Readiness'}
            </span>
            <Share2 className="w-4 h-4 text-amber-500" />
          </div>
          <div className="flex items-center gap-3">
            <svg
              className="w-11 h-11 shrink-0 -rotate-90"
              viewBox="0 0 44 44"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                strokeWidth="4"
                className="stroke-slate-200 dark:stroke-slate-800"
              />
              <circle
                cx="22"
                cy="22"
                r={ringRadius}
                fill="none"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringOffset}
                className="stroke-amber-500 transition-all duration-500"
              />
            </svg>
            <div>
              <p className="font-mono text-lg sm:text-xl font-semibold tabular-nums text-slate-900 dark:text-slate-100 leading-none">
                {readinessPct}%
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {completedCount}/{totalChecklistCount} · {language === 'lg' ? 'Gabana' : 'Share'}
              </p>
            </div>
          </div>
        </button>
      </section>

      {/* Interactive 48-Hour Constitutional Detention Timer */}
      <DetentionTimer language={language} />

      {/* Severe Weather / Disaster Alert Strip (Open-Meteo real feed) */}
      {weather && (
        <section
          className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            weather.severity === 'severe'
              ? 'border-red-500/40 bg-red-500/10'
              : weather.severity === 'advisory'
              ? 'border-amber-500/40 bg-amber-500/10'
              : 'border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D]'
          }`}
        >
          <div className="flex items-start gap-3.5">
            {weather.severity === 'severe' ? (
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            ) : (
              <CloudRain className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {weather.severity === 'severe'
                  ? language === 'lg'
                    ? 'Okulabula ku mbeera y’obudde'
                    : 'Severe weather alert'
                  : language === 'lg'
                  ? 'Embeera y’obudde mu kitundu'
                  : 'Local weather & disaster watch'}
                {' · '}
                <span className="font-normal text-slate-600 dark:text-slate-400">
                  {weather.locationLabel}
                  {weather.temperatureC !== null ? ` · ${weather.temperatureC}°C` : ''}
                  {weather.windSpeedKmh !== null ? ` · ${weather.windSpeedKmh} km/h` : ''}
                </span>
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {weather.alerts.length > 0 ? weather.alerts[0][language] : weather.conditionText[language]}
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate('settings')}
            className="min-h-[40px] px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            {language === 'lg' ? 'Enteekateeka y’obubaka' : 'Alert settings'}
          </button>
        </section>
      )}

      {/* Cross-Device Offline App Install Banner */}
      <InstallBanner language={language} />

      {/* Quick Scenario Access Grid */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {language === 'lg' ? 'Embeera z’oyinza okusanga' : 'Quick Encounter Guides'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg'
                ? 'Amagezi amangu n’ebyo by’olina okukola mu buli mbeera.'
                : 'Step-by-step rights, exact words to say, and offline checklists.'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('rights')}
            className="min-h-[40px] text-sm font-medium text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            {language === 'lg' ? 'Laba byonna' : 'All guides'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RIGHTS_SCENARIOS.map((scenario) => (
            <button
              key={scenario.id}
              onClick={() => onNavigate('rights', scenario.id)}
              className="text-left group rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-5 hover:border-amber-500/50 transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono tabular-nums">{scenario.number}</span>
                  <span>{scenario.articles.join(' · ')}</span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                  {scenario.title[language]}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {scenario.summary[language]}
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-[#1E2733]">
                <span>
                  {scenario.checklist.length}{' '}
                  {language === 'lg' ? 'eby’okukola' : 'checklist steps'}
                </span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Constitution Spotlight Row */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-amber-400 font-medium">
            <Scale className="w-4 h-4" />
            <span>
              {language === 'lg'
                ? 'Uganda yaffe · Ssemateeka n’Amateeka g’Ensi Yonna'
                : 'Uganda yaffe · Constitutional & International Accountability'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            {language === 'lg'
              ? 'Amateeka ga Uganda n’ebitongole by’ensi yonna ebikukuuma'
              : 'Domestic statutes, court rulings & international legal avenues'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {language === 'lg'
              ? 'Articles 1–50, HRE Act 2019, Torture Act 2012, POMA 2020, EACJ (Arusha), ACHPR (Banjul), ICC, UN ne IPOD.'
              : `Includes Articles 1–50, Human Rights (Enforcement) Act 2019 (personal officer liability), Torture Act 2012, POMA 2020 assembly ruling, EACJ, ACHPR, ICC, UN treaties, and IPOD. ${bookmarkedCount} bookmarked.`}
          </p>
        </div>
        <button
          onClick={() => onNavigate('law')}
          className="min-h-[48px] px-5 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <BookOpen className="w-4 h-4" />
          {language === 'lg' ? 'Soma Ssemateeka' : 'Open Constitution'}
        </button>
      </section>

      {/* Civic Awareness & Humanitarian Reality */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              {language === 'lg'
                ? 'Obulamu bw’Abantu n’Obuyambi'
                : 'Civic Awareness & Humanitarian Care'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg'
                ? 'Okuyimirira n’abakoseddwa amataba, abakadde, n’okukuuma obujulizi obukakasiddwa.'
                : 'Addressing real hardships — flooding, vulnerable citizens, and verified documentation.'}
            </p>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Uganda yaffe · {language === 'lg' ? 'Emirembe n’obwenkanya' : 'Peace & dignity'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          <article className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-black overflow-hidden">
              <img
                src="/assets/aistudio/applogo_19ce975c.webp"
                alt="Campaign awareness graphic"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-3"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'lg' ? 'Ekiwulirizibwa' : 'Civic voice'}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {language === 'lg'
                    ? 'Okumanyisa abantu mu mirembe'
                    : 'Verify before you share'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {language === 'lg'
                    ? 'Tereka obujulizi obukakasiddwa (essaawa, ekifo, n’eddoboozi) nga tonnabusaasaanya okwewala amawulire amakyamu.'
                    : 'Use Ddembe’s audio vault and SHA-256 timestamping to preserve verified facts rather than forwarding unconfirmed social screenshots.'}
                </p>
              </div>
              <button
                onClick={() => onNavigate('record')}
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline self-start"
              >
                {language === 'lg' ? 'Ggulawo amaloboozi' : 'Open evidence vault'}
              </button>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
              <img
                src="/assets/aistudio/3_57faedcd.webp"
                alt="Families wading through floodwater with belongings"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'lg' ? 'Amataba n’ebizibu by’obutonde' : 'Floods & displacement'}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {language === 'lg'
                    ? 'Okwerinda amataba n’obuyambi'
                    : 'Severe weather & rescue'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {language === 'lg'
                    ? 'Goberera okulabula kw’obudde mu Ddembe era okubire Fire & Rescue ku 0800 121 222 oba 112.'
                    : 'Monitor live local rainfall alerts inside Ddembe and dial Fire & Rescue toll-free on 0800 121 222 or 112 during floods.'}
                </p>
              </div>
              <a
                href="tel:0800121222"
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline self-start"
              >
                {language === 'lg' ? 'Kuba 0800 121 222' : 'Call rescue · 0800 121 222'}
              </a>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] overflow-hidden flex flex-col">
            <div className="aspect-[16/10] bg-slate-900 overflow-hidden">
              <img
                src="/assets/aistudio/4_76b18f74.webp"
                alt="Elderly Ugandan citizen resting outdoors"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {language === 'lg' ? 'Ekitiibwa ky’abakadde' : 'Vulnerable citizen rights'}
                </p>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {language === 'lg'
                    ? 'Ekitiibwa n’obuyambi bw’amateeka'
                    : 'Dignity & equal protection'}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {language === 'lg'
                    ? 'Articles 21 ne 24 zikuuma abakadde n’abalina obwetaavu. Kuba UHRC (0800 100 766) oba ULS (0800 355 355).'
                    : 'Articles 21 and 24 guarantee dignity and equality for elders and vulnerable communities. Report neglect or abuse to UHRC (0800 100 766).'}
                </p>
              </div>
              <a
                href="tel:0800100766"
                className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline self-start"
              >
                {language === 'lg' ? 'Kuba UHRC · 0800 100 766' : 'Call UHRC · 0800 100 766'}
              </a>
            </div>
          </article>
        </div>
      </section>

      {/* Builder Credit (Latif) & Legal Disclaimer */}
      <BuilderLegalSection language={language} variant="compact" />
    </div>
  );
};
