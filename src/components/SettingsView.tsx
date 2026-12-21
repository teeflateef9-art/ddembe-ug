import React, { useEffect, useState } from 'react';
import {
  Bell,
  Cloud,
  Download,
  Fingerprint,
  Lock,
  LogIn,
  LogOut,
  Mic,
  Moon,
  Share2,
  Sun,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { ALARM_LEVELS } from '../data/content';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { alarmEngine } from '../lib/audioEngine';
import { BuilderLegalSection } from './BuilderLegalSection';
import {
  generateSalt,
  hashPin,
  isPlatformBiometricAvailable,
  registerBiometricCredential,
} from '../lib/security';
import type {
  AlarmLevel,
  Language,
  SafetySettings,
  SecurityLockState,
  SosAlertEntry,
  WeatherAlertState,
} from '../types/app';
import type { User } from 'firebase/auth';

interface SettingsViewProps {
  settings: SafetySettings;
  onUpdateSettings: (patch: Partial<SafetySettings>) => void;
  security: SecurityLockState;
  onUpdateSecurity: (next: SecurityLockState) => void;
  onLockNow: () => void;
  user: User | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onDownloadOfflinePack: () => Promise<string>;
  onRefreshWeather: () => Promise<void>;
  weather: WeatherAlertState | null;
  voiceSupported: boolean;
  voiceListening: boolean;
  onToggleVoice: () => void;
  onOpenShare: () => void;
  isOnline: boolean;
  alertLogs: SosAlertEntry[];
  onDeleteAlert: (id: string) => Promise<void>;
  onClearAlertHistory: () => Promise<void>;
  onResetDeviceVault: () => Promise<void>;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  security,
  onUpdateSecurity,
  onLockNow,
  user,
  onSignIn,
  onSignOut,
  onDownloadOfflinePack,
  onRefreshWeather,
  weather,
  voiceSupported,
  voiceListening,
  onToggleVoice,
  onOpenShare,
  isOnline,
  alertLogs,
  onDeleteAlert,
  onClearAlertHistory,
  onResetDeviceVault,
}) => {
  const { language } = settings;
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const [pinDraft, setPinDraft] = useState('');
  const [pinLength, setPinLength] = useState<4 | 6>(security.pinLength);
  const [pinMessage, setPinMessage] = useState('');
  const [bioAvailable, setBioAvailable] = useState(false);
  const [offlineStatus, setOfflineStatus] = useState('');
  const [confirmClearHistory, setConfirmClearHistory] = useState(false);
  const [confirmResetVault, setConfirmResetVault] = useState(false);
  const [notifStatus, setNotifStatus] = useState<string>(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [previewingLevel, setPreviewingLevel] = useState<AlarmLevel | null>(null);
  const [keywordsDraft, setKeywordsDraft] = useState(settings.voiceKeywords.join(', '));

  useEffect(() => {
    void isPlatformBiometricAvailable().then(setBioAvailable);
  }, []);

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!new RegExp(`^\\d{${pinLength}}$`).test(pinDraft)) {
      setPinMessage(
        language === 'lg'
          ? `Yingiza ennamba ${pinLength} zokka.`
          : `Please enter exactly ${pinLength} digits.`
      );
      return;
    }
    const salt = generateSalt();
    const hash = await hashPin(pinDraft, salt);
    onUpdateSecurity({
      ...security,
      enabled: true,
      pinSalt: salt,
      pinHash: hash,
      pinAlgo: 'pbkdf2-sha256',
      pinLength,
    });
    setPinDraft('');
    setPinMessage(
      language === 'lg'
        ? 'Pasiwadi etereddwa ne PBKDF2-SHA-256.'
        : 'Passcode enabled with PBKDF2-SHA-256 (120,000 rounds) and lockout protection.'
    );
  };

  const handleDisablePin = () => {
    alarmEngine.stop();
    onUpdateSecurity({
      enabled: false,
      pinHash: null,
      pinSalt: null,
      pinAlgo: 'pbkdf2-sha256',
      pinLength: 4,
      biometricEnabled: false,
      credentialId: null,
    });
    setPinMessage(language === 'lg' ? 'Pasiwadi eggyiddwako.' : 'Passcode lock disabled.');
  };

  const handleEnableBiometric = async () => {
    if (!security.enabled) {
      setPinMessage(
        language === 'lg'
          ? 'Sooka oteekewo pasiwadi ey’ennamba.'
          : 'Set a backup PIN passcode first before enabling biometrics.'
      );
      return;
    }
    const credId = await registerBiometricCredential(user?.email || 'Ddembe User');
    if (credId) {
      onUpdateSecurity({ ...security, biometricEnabled: true, credentialId: credId });
      setPinMessage(
        language === 'lg' ? 'Ekinkumu oba ffeesi bitegekeddwa.' : 'Biometric unlock enabled.'
      );
    } else {
      setPinMessage(
        language === 'lg'
          ? 'Teetusobola kutegeka biometriki ku ssimu eno.'
          : 'Biometric setup was cancelled or is unsupported on this device.'
      );
    }
  };

  const handleRequestNotification = async () => {
    if (typeof Notification === 'undefined') {
      setNotifStatus('unsupported');
      return;
    }
    const perm = await Notification.requestPermission();
    setNotifStatus(perm);
    if (perm === 'granted') {
      new Notification('Ddembe — Know Your Rights', {
        body:
          language === 'lg'
            ? 'Obubaka bw’okujjukiza n’obulabe bw’obudde butegekeddwa.'
            : 'Daily safety check-ins and severe weather alerts are now active.',
        icon: '/pwa-192x192.png',
      });
    }
  };

  const handleOfflineDownload = async () => {
    const result = await onDownloadOfflinePack();
    setOfflineStatus(result);
  };

  const handlePreviewAlarm = (level: AlarmLevel) => {
    if (previewingLevel === level) {
      alarmEngine.stop();
      setPreviewingLevel(null);
      return;
    }
    setPreviewingLevel(level);
    alarmEngine.start(level, settings.alarmVolume, false);
    window.setTimeout(() => {
      setPreviewingLevel((curr) => (curr === level ? null : curr));
    }, 2600);
  };

  const handleSaveKeywords = () => {
    const list = keywordsDraft
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length >= 2 && s.length <= 24)
      .slice(0, 8);
    if (list.length > 0) {
      onUpdateSettings({ voiceKeywords: list });
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'lg' ? 'Enteekateeka n’Obukuumi' : 'Safety Settings'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === 'lg'
            ? 'Fuga olulimi, ekikwata ku ssimu, alamu, cloud backup, n’obubaka.'
            : 'Manage language, discreet dark mode, cloud sync, passcode lock, alarms, and offline access.'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Cloud Backup & Social */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Cloud className="w-4 h-4 text-amber-500" />
                {language === 'lg' ? 'Cloud Backup' : 'Secure Cloud Backup'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {user
                  ? user.email
                  : language === 'lg'
                  ? 'Ebikuumiddwa ku ssimu yokka. Yingira okutereka ku cloud.'
                  : 'Sign in with Google to sync contacts, checklists, alerts, and recording metadata hashes.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {user ? (
              <button
                onClick={onSignOut}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-sm font-medium flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                {language === 'lg' ? 'Fuluma' : 'Sign out'}
              </button>
            ) : (
              <button
                onClick={onSignIn}
                className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                {language === 'lg' ? 'Yingira ne Google' : 'Sign in with Google'}
              </button>
            )}
            <button
              onClick={onOpenShare}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-sm font-medium flex items-center gap-2"
            >
              <Share2 className="w-4 h-4 text-amber-500" />
              {language === 'lg' ? 'Gabana okwetegeka' : 'Share progress'}
            </button>
          </div>

          {/* Language & Theme */}
          <div className="pt-4 border-t border-slate-100 dark:border-[#1E2733] grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg' ? 'Olulimi' : 'Language'}
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#090C10]">
                {(['en', 'lg'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => onUpdateSettings({ language: lang })}
                    className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors ${
                      language === lang
                        ? 'bg-white dark:bg-[#19202A] text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {lang === 'en' ? 'English' : 'Luganda'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg' ? 'Endabika' : 'Appearance'}
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-[#090C10]">
                <button
                  onClick={() => onUpdateSettings({ theme: 'dark' })}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    settings.theme === 'dark'
                      ? 'bg-white dark:bg-[#19202A] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  {language === 'lg' ? 'Ekizikiza' : 'Dark'}
                </button>
                <button
                  onClick={() => onUpdateSettings({ theme: 'light' })}
                  className={`min-h-[38px] rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    settings.theme === 'light'
                      ? 'bg-white dark:bg-[#19202A] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  {language === 'lg' ? 'Ekitangaala' : 'Light'}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Offline Mode & PWA Install */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <WifiOff className="w-4 h-4 text-amber-500" />
                {language === 'lg' ? 'Okukola awatali yintaneeti' : 'Offline-First Pack'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {isOnline
                  ? language === 'lg'
                    ? 'Oli ku yintaneeti. Terekera ddala ebitabo byonna ku ssimu.'
                    : 'Online now. Cache all English & Luganda guides, Constitution articles, and hotlines for remote areas.'
                  : language === 'lg'
                  ? 'Okola awatali yintaneeti nga okozesa ebiterekeddwa.'
                  : 'Currently offline. Using cached guides and local vault.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleOfflineDownload}
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-semibold text-sm flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              {language === 'lg' ? 'Tereka ebitabo byonna' : 'Download Offline Pack'}
            </button>

            {!isInstalled && isInstallable && (
              <button
                onClick={install}
                className="min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {language === 'lg' ? 'Teeka app ku ssimu' : 'Install App'}
              </button>
            )}

            {!isInstalled && !isInstallable && isIOS && (
              <button
                onClick={() => setShowIOSGuide(true)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] text-sm font-medium"
              >
                {language === 'lg' ? 'Teeka ku iPhone' : 'Install on iOS'}
              </button>
            )}
          </div>

          {offlineStatus && (
            <p className="text-xs text-emerald-600 dark:text-emerald-400">{offlineStatus}</p>
          )}

          {showIOSGuide && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-slate-700 dark:text-slate-200 space-y-1">
              <p className="font-semibold">Install on iPhone / iPad</p>
              <p>1. Tap Share in Safari. 2. Select Add to Home Screen.</p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="underline text-amber-600 dark:text-amber-400 pt-1"
              >
                Close
              </button>
            </div>
          )}
        </section>

        {/* Passcode Lock & Biometric Auth */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-500" />
                {language === 'lg' ? 'Pasiwadi n’Ekinkumu' : 'Passcode & Biometric Lock'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {security.enabled
                  ? language === 'lg'
                    ? 'App ekuumibwa ne PBKDF2-SHA-256 n’okwesiba bw’okozesa ensobi.'
                    : 'Protected with PBKDF2-SHA-256 (120,000 rounds) and failed-attempt lockout.'
                  : language === 'lg'
                  ? 'Teekawo pasiwadi okukuuma nnamba zo n’amaloboozi.'
                  : 'Protect contacts, recordings, and SOS history with a hardened PIN and optional biometrics.'}
              </p>
            </div>
            {security.enabled && (
              <button
                onClick={onLockNow}
                className="min-h-[40px] px-3.5 rounded-xl border border-amber-500/40 text-amber-600 dark:text-amber-400 text-xs font-semibold whitespace-nowrap"
              >
                {language === 'lg' ? 'Siba kati' : 'Lock now'}
              </button>
            )}
          </div>

          <form onSubmit={handleSavePin} className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#090C10]">
                {([4, 6] as const).map((len) => (
                  <button
                    type="button"
                    key={len}
                    onClick={() => {
                      setPinLength(len);
                      setPinDraft('');
                    }}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                      pinLength === len
                        ? 'bg-white dark:bg-[#19202A] text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {len} digits
                  </button>
                ))}
              </div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={pinLength}
                value={pinDraft}
                onChange={(e) => setPinDraft(e.target.value.replace(/\D/g, ''))}
                placeholder={pinLength === 4 ? '••••' : '••••••'}
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-sm font-mono tracking-widest"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                className="min-h-[42px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
              >
                {security.enabled
                  ? language === 'lg'
                    ? 'Kyusa pasiwadi'
                    : 'Update PIN'
                  : language === 'lg'
                  ? 'Teekawo pasiwadi'
                  : 'Enable PIN'}
              </button>
              <button
                type="button"
                onClick={handleEnableBiometric}
                disabled={!bioAvailable}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
              >
                <Fingerprint className="w-4 h-4 text-amber-500" />
                {security.biometricEnabled
                  ? language === 'lg'
                    ? 'Biometriki ekola'
                    : 'Biometrics enabled'
                  : bioAvailable
                  ? language === 'lg'
                    ? 'Teekako ekinkumu'
                    : 'Enable biometrics'
                  : language === 'lg'
                  ? 'Biometriki teriiwo'
                  : 'Biometrics unavailable'}
              </button>
              {security.enabled && (
                <button
                  type="button"
                  onClick={handleDisablePin}
                  className="min-h-[42px] px-4 rounded-xl border border-red-500/30 text-red-500 text-xs font-medium"
                >
                  {language === 'lg' ? 'Ggyako' : 'Disable'}
                </button>
              )}
            </div>
          </form>

          {pinMessage && <p className="text-xs text-amber-600 dark:text-amber-400">{pinMessage}</p>}

          <label className="flex items-center justify-between gap-3 pt-3 border-t border-slate-100 dark:border-[#1E2733] cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {language === 'lg' ? 'Ekisangula ekisirikidde (ssaawa)' : 'Discreet clock camouflage'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg'
                  ? 'Laga essaawa n’obudde ng’essimu esibiddwa.'
                  : 'Show a quiet clock & weather screen when locked.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.discreetLockScreen}
              onChange={(e) => onUpdateSettings({ discreetLockScreen: e.target.checked })}
              className="w-5 h-5 accent-amber-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 pt-2 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {language === 'lg' ? 'Okubikka sikirini bw’okyusa app' : 'Privacy screen shield'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg'
                  ? 'Bikka ebirimu ng’ogenze mu app endala obutalaga bifaananyi.'
                  : 'Blurs/hides screen content when switching apps or locking your phone.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.privacyShieldEnabled !== false}
              onChange={(e) => onUpdateSettings({ privacyShieldEnabled: e.target.checked })}
              className="w-5 h-5 accent-amber-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 pt-2">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {language === 'lg' ? 'Okwesiba bw’oba tokola' : 'Auto-lock after inactivity'}
            </span>
            <select
              value={settings.autoLockMinutes}
              onChange={(e) => onUpdateSettings({ autoLockMinutes: Number(e.target.value) })}
              className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-xs font-medium"
            >
              <option value={0}>{language === 'lg' ? 'Nedda' : 'Off'}</option>
              <option value={1}>1 min</option>
              <option value={5}>5 min</option>
              <option value={15}>15 min</option>
            </select>
          </label>
        </section>

        {/* Custom Alarm Sounds & Voice Panic */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-500" />
              {language === 'lg' ? 'Amaloboozi ga alamu & Voice SOS' : 'Alarm Levels & Voice SOS'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg'
                ? 'Londa eddoboozi lya buli mutendera gw’akabi era ogezeeko.'
                : 'Choose and preview custom offline alarm tones per emergency level.'}
            </p>
          </div>

          <div className="space-y-2">
            {ALARM_LEVELS.map((lvl) => (
              <div
                key={lvl.id}
                className={`rounded-xl border p-3 flex items-center justify-between gap-3 ${
                  settings.alarmLevel === lvl.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-200 dark:border-[#1E2733]'
                }`}
              >
                <button
                  onClick={() => onUpdateSettings({ alarmLevel: lvl.id })}
                  className="text-left flex-1 min-w-0"
                >
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {lvl.label[language]}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {lvl.description[language]}
                  </p>
                </button>
                <button
                  onClick={() => handlePreviewAlarm(lvl.id)}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium flex items-center gap-1.5 whitespace-nowrap"
                >
                  {previewingLevel === lvl.id ? (
                    <VolumeX className="w-3.5 h-3.5 text-red-500" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  {previewingLevel === lvl.id ? 'Stop' : 'Test'}
                </button>
              </div>
            ))}
          </div>

          <label className="block space-y-1.5 pt-2">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{language === 'lg' ? 'Eddoboozi' : 'Alarm volume'}</span>
              <span className="font-mono tabular-nums">{Math.round(settings.alarmVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="0.9"
              step="0.05"
              value={settings.alarmVolume}
              onChange={(e) => onUpdateSettings({ alarmVolume: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </label>

          {/* Voice-activated SOS */}
          <div className="pt-3 border-t border-slate-100 dark:border-[#1E2733] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {language === 'lg' ? 'Voice SOS (okuyita mu ddoboozi)' : 'Voice-activated panic'}
                </span>
              </div>
              {voiceSupported ? (
                <button
                  onClick={onToggleVoice}
                  className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold ${
                    voiceListening
                      ? 'bg-red-600 text-white'
                      : 'border border-slate-200 dark:border-[#1E2733] text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {voiceListening
                    ? language === 'lg'
                      ? 'Yimiriza'
                      : 'Listening'
                    : language === 'lg'
                    ? 'Tandika'
                    : 'Enable'}
                </button>
              ) : (
                <span className="text-xs text-slate-400">Unsupported</span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={keywordsDraft}
                onChange={(e) => setKeywordsDraft(e.target.value)}
                placeholder="help me, emergency, nnyamba, akabi"
                className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-xs"
              />
              <button
                onClick={handleSaveKeywords}
                className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium"
              >
                Save
              </button>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 pt-2 cursor-pointer">
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {language === 'lg'
                ? 'Tandika okukwata amaloboozi nga SOS ekubiddwa'
                : 'Auto-start audio recording on SOS'}
            </span>
            <input
              type="checkbox"
              checked={settings.autoRecordOnSos}
              onChange={(e) => onUpdateSettings({ autoRecordOnSos: e.target.checked })}
              className="w-5 h-5 accent-amber-500"
            />
          </label>
        </section>

        {/* Push Notifications & Severe Weather Alerts */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-500" />
                {language === 'lg'
                  ? 'Okujjukizibwa n’okulabula ku budde'
                  : 'Reminders & Severe Weather Alerts'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {language === 'lg'
                  ? `Embeera y’obubaka: ${notifStatus}. ${weather ? `${weather.locationLabel}: ${weather.conditionText.lg}` : ''}`
                  : `Notification permission: ${notifStatus}. ${weather ? `${weather.locationLabel}: ${weather.conditionText.en}` : ''}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={handleRequestNotification}
                className="min-h-[42px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs whitespace-nowrap"
              >
                {notifStatus === 'granted'
                  ? language === 'lg'
                    ? 'Gezaako obubaka'
                    : 'Send test alert'
                  : language === 'lg'
                  ? 'Kiriza obubaka'
                  : 'Enable notifications'}
              </button>
              <button
                onClick={onRefreshWeather}
                className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium whitespace-nowrap"
              >
                {language === 'lg' ? 'Laba obudde kati' : 'Refresh weather'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-[#1E2733]">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-slate-700 dark:text-slate-300">
                {language === 'lg' ? 'Okujjukiza kwa buli lunaku' : 'Daily safety reminder'}
              </span>
              <input
                type="checkbox"
                checked={settings.dailyReminderEnabled}
                onChange={(e) => onUpdateSettings({ dailyReminderEnabled: e.target.checked })}
                className="w-5 h-5 accent-amber-500"
              />
            </label>
            <label className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {language === 'lg' ? 'Essaawa' : 'Reminder time'}
              </span>
              <input
                type="time"
                value={settings.dailyReminderTime}
                onChange={(e) => onUpdateSettings({ dailyReminderTime: e.target.value })}
                className="min-h-[40px] px-2.5 rounded-lg border border-slate-200 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] text-sm font-mono tabular-nums"
              />
            </label>
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-sm text-slate-700 dark:text-slate-300">
                {language === 'lg' ? 'Okulabula kw’obudde' : 'Severe weather alerts'}
              </span>
              <input
                type="checkbox"
                checked={settings.weatherAlertsEnabled}
                onChange={(e) => onUpdateSettings({ weatherAlertsEnabled: e.target.checked })}
                className="w-5 h-5 accent-amber-500"
              />
            </label>
          </div>

          <label className="block space-y-1.5 pt-3 border-t border-slate-100 dark:border-[#1E2733]">
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{language === 'lg' ? 'Embiro z’okusoma eddoboozi' : 'Audio readout speed'}</span>
              <span className="font-mono tabular-nums">{settings.speechRate.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min="0.75"
              max="1.25"
              step="0.05"
              value={settings.speechRate}
              onChange={(e) => onUpdateSettings({ speechRate: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
          </label>
        </section>

        {/* SOS Alert History & Privacy Cleanup */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {language === 'lg' ? 'Ebyafaayo bya SOS n’Okusiimuula' : 'Alert History & Privacy Cleanup'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {alertLogs.length} {language === 'lg' ? 'ebikwatibwa bya SOS' : 'logged alerts'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {alertLogs.length > 0 && !confirmClearHistory && (
                <button
                  onClick={() => setConfirmClearHistory(true)}
                  className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:border-red-500/40 hover:text-red-500 text-xs font-medium whitespace-nowrap"
                >
                  {language === 'lg' ? 'Siimuula ebyafaayo' : 'Clear alert history'}
                </button>
              )}
              {confirmClearHistory && (
                <>
                  <button
                    onClick={async () => {
                      await onClearAlertHistory();
                      setConfirmClearHistory(false);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    {language === 'lg' ? 'Kakasa okusiimuula' : 'Confirm clear'}
                  </button>
                  <button
                    onClick={() => setConfirmClearHistory(false)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium whitespace-nowrap"
                  >
                    {language === 'lg' ? 'Nedda' : 'Cancel'}
                  </button>
                </>
              )}
              {!confirmResetVault ? (
                <button
                  onClick={() => setConfirmResetVault(true)}
                  className="min-h-[40px] px-3.5 rounded-xl border border-red-500/30 text-red-500 text-xs font-medium whitespace-nowrap"
                >
                  {language === 'lg' ? 'Reset data yonna' : 'Reset device vault'}
                </button>
              ) : (
                <>
                  <button
                    onClick={async () => {
                      await onResetDeviceVault();
                      setConfirmResetVault(false);
                    }}
                    className="min-h-[40px] px-3.5 rounded-xl bg-red-600 text-white text-xs font-semibold whitespace-nowrap"
                  >
                    {language === 'lg' ? 'Kakasa reset' : 'Wipe local data'}
                  </button>
                  <button
                    onClick={() => setConfirmResetVault(false)}
                    className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium whitespace-nowrap"
                  >
                    {language === 'lg' ? 'Nedda' : 'Cancel'}
                  </button>
                </>
              )}
            </div>
          </div>

          {alertLogs.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-[#1E2733]">
              {language === 'lg'
                ? 'Tewali byafaayo bya SOS.'
                : 'History is clean — no SOS alerts logged.'}
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1E2733] border-t border-slate-100 dark:border-[#1E2733]">
              {alertLogs.map((entry) => (
                <div key={entry.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {entry.trigger} · {entry.level} · {new Date(entry.createdAt).toLocaleString()}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {entry.latitude && entry.longitude
                        ? `GPS ${entry.latitude}, ${entry.longitude}`
                        : language === 'lg'
                        ? 'Tewali GPS'
                        : 'No GPS captured'}
                      {' · '}
                      {entry.recipientCount} {language === 'lg' ? 'abantu' : 'contacts'}
                    </p>
                  </div>
                  <button
                    onClick={() => void onDeleteAlert(entry.id)}
                    className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-[#1E2733] hover:text-red-500 hover:border-red-500/40 text-xs shrink-0"
                  >
                    {language === 'lg' ? 'Jjawo' : 'Delete'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Builder Credit (Latif / WhatsApp) & Legal Disclaimer */}
        <BuilderLegalSection language={language} variant="card" />
      </div>
    </div>
  );
};
