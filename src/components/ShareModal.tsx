import React, { useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { buildSocialShareText, generateReadinessCardBlob } from '../lib/shareCard';
import type { Language } from '../types/app';

interface ShareModalProps {
  language: Language;
  completedCount: number;
  totalCount: number;
  bookmarkedCount: number;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  language,
  completedCount,
  totalCount,
  bookmarkedCount,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const shareText = buildSocialShareText(completedCount, totalCount, bookmarkedCount, language);
  const shareUrl = typeof window !== 'undefined' ? window.location.origin : '';
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        const blob = await generateReadinessCardBlob(completedCount, totalCount, bookmarkedCount, language);
        if (blob && navigator.canShare) {
          const file = new File([blob], 'ddembe-readiness.png', { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'Ddembe — Know Your Rights',
              text: shareText,
              files: [file],
            });
            return;
          }
        }
        await navigator.share({
          title: 'Ddembe — Know Your Rights',
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled share
      }
    }
  };

  const handleDownloadCard = async () => {
    setDownloading(true);
    try {
      const blob = await generateReadinessCardBlob(completedCount, totalCount, bookmarkedCount, language);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'ddembe-readiness-card.png';
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setDownloading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText} ${shareUrl}`.trim());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const links = [
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
    },
    {
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`,
    },
    {
      label: 'Telegram',
      href: `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-slate-900 dark:text-slate-100 p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">
              {language === 'lg' ? 'Gabana okwetegeka kwo' : 'Share Your Readiness'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {language === 'lg'
                ? 'Tewali nnamba z’omu maka oba ebifo ebigabanibwa.'
                : 'Private contacts and GPS location are never included.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 dark:border-[#1E2733] flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white"
            aria-label="Close share dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Preview Card */}
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] p-4 space-y-3">
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-4xl font-semibold text-amber-500 tabular-nums">{pct}%</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {completedCount}/{totalCount} {language === 'lg' ? 'ebimaliriziddwa' : 'steps'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-amber-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{shareText}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {links.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] hover:border-amber-500/50 text-sm font-medium flex items-center justify-center whitespace-nowrap transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              onClick={handleNativeShare}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Share2 className="w-4 h-4" />
              {language === 'lg' ? 'Gabana' : 'Share'}
            </button>
          )}
          <button
            onClick={handleDownloadCard}
            disabled={downloading}
            className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {language === 'lg' ? 'Wanula kaadi' : 'Save PNG'}
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-sm font-medium flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            {copied ? (language === 'lg' ? 'Kikoppeddwa' : 'Copied') : language === 'lg' ? 'Koppa' : 'Copy text'}
          </button>
        </div>
      </div>
    </div>
  );
};
