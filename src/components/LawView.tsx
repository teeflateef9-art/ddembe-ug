import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Search, Square, Volume2 } from 'lucide-react';
import { CONSTITUTION_ARTICLES } from '../data/content';
import { speakText, stopSpeaking } from '../lib/speech';
import type { ConstitutionArticle, Language } from '../types/app';

interface LawViewProps {
  language: Language;
  bookmarkedArticles: string[];
  onToggleBookmark: (articleId: string) => void;
  speechRate: number;
}

const CATEGORIES: {
  id: 'all' | 'saved' | ConstitutionArticle['category'];
  label: { en: string; lg: string };
}[] = [
  { id: 'all', label: { en: 'All', lg: 'Byonna' } },
  { id: 'saved', label: { en: 'Saved', lg: 'Ebiterekeddwa' } },
  { id: 'civic-power', label: { en: 'Citizen Power', lg: 'Amaanyi g’Abantu' } },
  { id: 'liberty', label: { en: 'Liberty', lg: 'Eddembe' } },
  { id: 'dignity', label: { en: 'Dignity & Torture', lg: 'Ekitiibwa' } },
  { id: 'privacy', label: { en: 'Privacy & Property', lg: 'Ekyama' } },
  { id: 'fair-hearing', label: { en: 'Fair Trial', lg: 'Obwenkanya' } },
  { id: 'freedoms', label: { en: 'Assembly', lg: 'Okukungaana' } },
  { id: 'enforcement', label: { en: 'Officer Liability', lg: 'Omuvunaanyizibwa' } },
  { id: 'police-act', label: { en: 'Police Act', lg: 'Poliisi' } },
  { id: 'international', label: { en: 'UN / EACJ / ACHPR / ICC', lg: 'Ensi Yonna' } },
  { id: 'dialogue', label: { en: 'IPOD Dialogue', lg: 'IPOD' } },
];

export const LawView: React.FC<LawViewProps> = ({
  language,
  bookmarkedArticles,
  onToggleBookmark,
  speechRate,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | 'saved' | ConstitutionArticle['category']>('all');
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  useEffect(() => () => stopSpeaking(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONSTITUTION_ARTICLES.filter((article) => {
      if (category === 'saved' && !bookmarkedArticles.includes(article.id)) return false;
      if (category !== 'all' && category !== 'saved' && article.category !== category) return false;
      if (!q) return true;
      return (
        article.articleNumber.toLowerCase().includes(q) ||
        article.title.en.toLowerCase().includes(q) ||
        article.title.lg.toLowerCase().includes(q) ||
        article.keyProvision.en.toLowerCase().includes(q) ||
        article.keyProvision.lg.toLowerCase().includes(q)
      );
    });
  }, [query, category, bookmarkedArticles]);

  const handleRead = (article: ConstitutionArticle) => {
    if (speakingId === article.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(article.id);
    speakText(
      `${article.articleNumber}. ${article.title[language]}. ${article.keyProvision[language]}. ${article.practicalTip[language]}`,
      language,
      speechRate,
      () => setSpeakingId(null)
    );
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'lg'
            ? 'Ssemateeka n’Amateeka g’Ensi Yonna'
            : 'Law, Constitution & Accountability'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === 'lg'
            ? 'Uganda yaffe · Ssemateeka wa 1995, HRE Act 2019, Torture Act 2012, POMA 2020, EACJ, ACHPR, ICC, UN ne IPOD.'
            : 'Constitution of Uganda (1995), personal officer liability statutes, Court rulings, and lawful international mechanisms (EACJ, ACHPR, ICC, UN, IPOD).'}
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              language === 'lg'
                ? 'Noonya ennyingo (23, torture, POMA, EACJ, ICC, IPOD, UN)...'
                : 'Search law or body (23, torture, POMA, officer liability, EACJ, ACHPR, ICC, IPOD)...'
            }
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === cat.id
                  ? 'bg-slate-900 text-white dark:bg-amber-500 dark:text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#11161D] dark:text-slate-300 dark:border dark:border-[#1E2733]'
              }`}
            >
              {cat.label[language]}
              {cat.id === 'saved' && bookmarkedArticles.length > 0 ? ` (${bookmarkedArticles.length})` : ''}
            </button>
          ))}
        </div>
      </div>

      {/* Articles List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            {language === 'lg' ? 'Tewali nnyingo zizuuliddwa' : 'No matching articles found'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {language === 'lg'
              ? 'Gezaako okukyusa ekigambo ky’onoonya.'
              : 'Try clearing your search or selecting All.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((article) => {
            const saved = bookmarkedArticles.includes(article.id);
            const isSpeaking = speakingId === article.id;
            return (
              <article
                key={article.id}
                className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono text-xs font-medium text-amber-600 dark:text-amber-400">
                        {article.articleNumber}
                        {article.source ? (
                          <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                            {' · '}
                            {article.source}
                          </span>
                        ) : null}
                      </p>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {article.title[language]}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleRead(article)}
                        className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-colors ${
                          isSpeaking
                            ? 'border-amber-500 bg-amber-500 text-slate-950'
                            : 'border-slate-200 dark:border-[#1E2733] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#19202A]'
                        }`}
                        aria-label={language === 'lg' ? 'Soma ennyingo' : 'Read article aloud'}
                      >
                        {isSpeaking ? <Square className="w-4 h-4 fill-current" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => onToggleBookmark(article.id)}
                        className={`min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center transition-colors ${
                          saved
                            ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                            : 'border-slate-200 dark:border-[#1E2733] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#19202A]'
                        }`}
                        aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                      >
                        {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {article.keyProvision[language]}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-[#1E2733] space-y-1">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {language === 'lg' ? 'Amagezi g’okukozesa' : 'Practical note'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {article.practicalTip[language]}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        {language === 'lg'
          ? 'Okumanyisa: Bino biwandiiko bya kumanyisa abantu eddembe lyabwe era tebiddayo mu kifo kya munnamateeka.'
          : 'Legal notice: These bilingual constitutional summaries are for public legal education and do not replace formal advice from a qualified advocate.'}
      </p>
    </div>
  );
};
