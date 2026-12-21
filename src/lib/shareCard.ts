import type { Language } from '../types/app';

export async function generateReadinessCardBlob(
  completedCount: number,
  totalCount: number,
  bookmarkedCount: number,
  lang: Language
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#090C10';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#11161D';
  ctx.strokeStyle = '#26303D';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(48, 48, 1104, 534, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.fillRect(96, 108, 64, 6);

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 56px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Ddembe', 96, 182);

  ctx.fillStyle = '#F59E0B';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Uganda yaffe', 96, 218);

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    lang === 'lg'
      ? 'Manya Eddembe Lyo — Emirembe n’Obwenkanya'
      : 'Know Your Rights — Peace, Justice & Rule of Law',
    96,
    264
  );

  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  ctx.fillStyle = '#F59E0B';
  ctx.font = '700 104px "IBM Plex Mono", monospace';
  ctx.fillText(`${pct}%`, 96, 392);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    lang === 'lg'
      ? `Obubonero ${completedCount} / ${totalCount} bumaliriziddwa`
      : `${completedCount} of ${totalCount} checklist steps reviewed`,
    96,
    448
  );

  ctx.fillStyle = '#94A3B8';
  ctx.font = '400 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    lang === 'lg'
      ? `Ennyingo eziterekeddwa: ${bookmarkedCount} · Legal Aid: 0800 355 355 · UHRC: 0800 100 766`
      : `Legal articles bookmarked: ${bookmarkedCount} · Legal Aid: 0800 355 355 · UHRC: 0800 100 766`,
    96,
    496
  );

  ctx.fillStyle = '#1E2733';
  ctx.beginPath();
  ctx.roundRect(96, 526, 1008, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.roundRect(96, 526, Math.max(16, (1008 * pct) / 100), 16, 8);
  ctx.fill();

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

export function buildSocialShareText(
  completedCount: number,
  totalCount: number,
  bookmarkedCount: number,
  lang: Language
): string {
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  if (lang === 'lg') {
    return `Uganda yaffe! Nmalirizza ${pct}% (${completedCount}/${totalCount}) eby’okwetegeka kw’eddembe lyange ku Ddembe, n’ennyingo ${bookmarkedCount} ez’amateeka ga Uganda n’ensi yonna. Legal Aid bweereere: 0800 355 355.`;
  }
  return `Uganda yaffe! I completed ${pct}% (${completedCount}/${totalCount}) of my Know Your Rights safety checklist on Ddembe, with ${bookmarkedCount} constitutional and international law provisions bookmarked. Free legal aid: 0800 355 355.`;
}
