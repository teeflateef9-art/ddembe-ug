import React, { useState } from 'react';
import {
  Check,
  Copy,
  MapPin,
  MessageSquare,
  Phone,
  Share2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALARM_LEVELS, UI_COPY } from '../data/content';
import type { AlarmLevel, EmergencyContact, Language } from '../types/app';

interface SosOverlayProps {
  language: Language;
  level: AlarmLevel;
  trigger: 'button' | 'voice' | 'test';
  coords: { lat: string; lon: string } | null;
  contacts: EmergencyContact[];
  isAlarmPlaying: boolean;
  isRecording: boolean;
  onStopAlarm: () => void;
  onClose: () => void;
  onTriggerLevel: (level: AlarmLevel) => void;
}

export const SosOverlay: React.FC<SosOverlayProps> = ({
  language,
  level,
  trigger,
  coords,
  contacts,
  isAlarmPlaying,
  isRecording,
  onStopAlarm,
  onClose,
  onTriggerLevel,
}) => {
  const [copied, setCopied] = useState(false);

  const mapsLink = coords
    ? `https://maps.google.com/?q=${coords.lat},${coords.lon}`
    : language === 'lg'
    ? 'Ekifo tekinnaba kufunibwa'
    : 'Location pending';

  const sosMessage =
    language === 'lg'
      ? `AKABI / SOS: Nneetaaga obuyambi amangu! Kino kye kifo kyange: ${mapsLink}. Bwe mba siraba ssimu, kuba Legal Aid (0800 355 355) oba poliisi (999).`
      : `EMERGENCY / SOS: I need urgent help right now. My current location: ${mapsLink}. If I cannot answer, please call Uganda Law Society Legal Aid (0800 355 355) or Police (999).`;

  const phoneList = contacts
    .map((c) => c.phone.replace(/[^+0-9]/g, ''))
    .filter(Boolean)
    .join(',');

  const smsHref = `sms:${phoneList}?body=${encodeURIComponent(sosMessage)}`;
  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(sosMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sosMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={UI_COPY.sos.activeTitle[language]}
    >
      <div className="w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-red-900/50 bg-[#0F1115] text-slate-100 p-6 space-y-5 max-h-[92vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-red-400">
              {trigger === 'voice'
                ? language === 'lg'
                  ? 'Ekiragiro ky’eddoboozi'
                  : 'Voice command triggered'
                : trigger === 'test'
                ? language === 'lg'
                  ? 'Okugezaako SOS'
                  : 'Test alert mode'
                : language === 'lg'
                ? 'SOS ey’amangu'
                : 'One-tap panic alert'}
              {' · '}
              {isRecording
                ? language === 'lg'
                  ? 'Amaloboozi gakwatibwa'
                  : 'Audio recording active'
                : language === 'lg'
                ? 'Eterese mu bwakasaale'
                : 'Logged securely'}
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-white">
              {UI_COPY.sos.activeTitle[language]}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
            aria-label="Close SOS overlay"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Location Readout */}
        <div className="rounded-xl border border-slate-800 bg-[#151920] p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <MapPin className="w-5 h-5 text-amber-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-xs text-slate-400">
                {language === 'lg' ? 'Ekifo kyo ekya GPS' : 'Current GPS coordinates'}
              </p>
              <p className="font-mono text-sm tabular-nums text-slate-100 truncate">
                {coords ? `${coords.lat}, ${coords.lon}` : language === 'lg' ? 'Tunoonya GPS…' : 'Acquiring GPS…'}
              </p>
            </div>
          </div>
          {coords && (
            <a
              href={mapsLink}
              target="_blank"
              rel="noreferrer"
              className="min-h-[40px] px-3 rounded-lg border border-slate-700 text-xs font-medium text-amber-400 flex items-center whitespace-nowrap shrink-0 hover:bg-slate-800"
            >
              {language === 'lg' ? 'Laba maapu' : 'Open map'}
            </a>
          )}
        </div>

        {/* Alarm Level Switcher & Mute */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {language === 'lg' ? 'Eddoboozi lya alamu' : 'Emergency alarm sound'}
            </span>
            {isAlarmPlaying && (
              <button
                onClick={onStopAlarm}
                className="min-h-[36px] px-3 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <VolumeX className="w-4 h-4" />
                {UI_COPY.sos.stopAlarm[language]}
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {ALARM_LEVELS.map((item) => (
              <button
                key={item.id}
                onClick={() => onTriggerLevel(item.id)}
                className={`min-h-[44px] px-2.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap truncate ${
                  level === item.id
                    ? 'border-red-500 bg-red-500/15 text-red-200'
                    : 'border-slate-800 bg-[#151920] text-slate-300 hover:border-slate-700'
                }`}
              >
                {item.label[language]}
              </button>
            ))}
          </div>
        </div>

        {/* Primary Emergency Dispatch Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <a
            href={smsHref}
            className="min-h-[52px] px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <MessageSquare className="w-4 h-4" />
            {UI_COPY.sos.sendSms[language]}
            {contacts.length > 0 ? ` (${contacts.length})` : ''}
          </a>
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noreferrer"
            className="min-h-[52px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            {UI_COPY.sos.shareWhatsApp[language]}
          </a>
          <a
            href="tel:0800355355"
            className="min-h-[48px] px-4 rounded-xl border border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4" />
            Legal Aid · 0800 355 355
          </a>
          <a
            href="tel:999"
            className="min-h-[48px] px-4 rounded-xl border border-slate-700 bg-[#151920] hover:bg-slate-800 text-slate-100 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Phone className="w-4 h-4" />
            {language === 'lg' ? 'Poliisi' : 'Police'} · 999 / 112
          </a>
        </div>

        {/* Copyable SOS Payload */}
        <div className="space-y-2 pt-1">
          <div className="rounded-xl border border-slate-800 bg-[#090C10] p-3 text-xs text-slate-300 leading-relaxed">
            {sosMessage}
          </div>
          <button
            onClick={handleCopy}
            className="w-full min-h-[44px] rounded-xl border border-slate-700 text-xs font-medium text-slate-200 hover:bg-slate-800/70 flex items-center justify-center gap-2 transition-colors"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied
              ? language === 'lg'
                ? 'Obubaka bukoppeddwa'
                : 'SOS text copied'
              : UI_COPY.sos.copyAlert[language]}
          </button>
        </div>

        <p className="text-[11px] text-slate-500 leading-relaxed">
          {language === 'lg'
            ? 'Amazima: Essimu ez’omu browser tezisobola kuweereza SMS mu kyama nga tolaze. Nyiga “Weereza SMS” okuggulawo obubaka obweteekeddwateekeddwa mangu.'
            : 'For privacy and device security, browsers open your pre-filled native SMS or WhatsApp composer rather than sending carrier SMS silently in the background. Tap Send Silent SMS to dispatch instantly.'}
        </p>
      </div>
    </div>
  );
};
