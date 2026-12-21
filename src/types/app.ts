export type Language = 'en' | 'lg';
export type ThemeMode = 'dark' | 'light';
export type AlarmLevel = 'discreet' | 'caution' | 'panic' | 'distress';
export type AppTab = 'home' | 'rights' | 'law' | 'record' | 'contacts' | 'settings';

export interface BilingualText {
  en: string;
  lg: string;
}

export interface ChecklistItem {
  id: string;
  text: BilingualText;
}

export interface RightsScenario {
  id: string;
  number: string;
  title: BilingualText;
  summary: BilingualText;
  articles: string[];
  sayThis: BilingualText[];
  doNotDo: BilingualText[];
  checklist: ChecklistItem[];
}

export type LawCategory =
  | 'liberty'
  | 'dignity'
  | 'privacy'
  | 'fair-hearing'
  | 'freedoms'
  | 'civic-power'
  | 'enforcement'
  | 'police-act'
  | 'international'
  | 'dialogue';

export interface ConstitutionArticle {
  id: string;
  articleNumber: string;
  category: LawCategory;
  source?: string;
  title: BilingualText;
  summary: BilingualText;
  keyProvision: BilingualText;
  practicalTip: BilingualText;
}

export interface DirectoryHotline {
  id: string;
  name: BilingualText;
  organization: BilingualText;
  phone: string;
  secondaryPhone?: string;
  ussd?: string;
  email?: string;
  website?: string;
  address?: string;
  category: 'emergency' | 'legal-aid' | 'human-rights' | 'rescue' | 'gbv-child' | 'oversight' | 'health';
  tollFree: boolean;
  notes: BilingualText;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  syncStatus?: 'synced' | 'local-only';
  createdAt?: number;
}

export interface RecordingEntry {
  id: string;
  title: string;
  scenario: string;
  durationSec: number;
  sizeBytes: number;
  mimeType: string;
  sha256: string;
  notes: string;
  latitude: string;
  longitude: string;
  createdAt: number;
  backupStatus: 'local-only' | 'synced';
}

export interface SosAlertEntry {
  id: string;
  level: AlarmLevel;
  trigger: 'button' | 'voice' | 'test';
  message: string;
  latitude: string;
  longitude: string;
  recipientCount: number;
  createdAt: number;
  syncStatus?: 'synced' | 'local-only';
}

export interface SafetySettings {
  language: Language;
  theme: ThemeMode;
  alarmLevel: AlarmLevel;
  alarmVolume: number;
  voiceCommandEnabled: boolean;
  voiceKeywords: string[];
  autoRecordOnSos: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string;
  weatherAlertsEnabled: boolean;
  discreetLockScreen: boolean;
  privacyShieldEnabled?: boolean;
  autoLockMinutes: number;
  speechRate: number;
}

export interface WeatherAlertState {
  locationLabel: string;
  temperatureC: number | null;
  windSpeedKmh: number | null;
  precipitationMm: number | null;
  conditionCode: number | null;
  conditionText: BilingualText;
  severity: 'normal' | 'advisory' | 'severe';
  alerts: BilingualText[];
  updatedAt: number;
}

export interface SecurityLockState {
  enabled: boolean;
  pinHash: string | null;
  pinSalt: string | null;
  pinAlgo?: 'pbkdf2-sha256' | 'sha256';
  pinLength: 4 | 6;
  biometricEnabled: boolean;
  credentialId: string | null;
}
