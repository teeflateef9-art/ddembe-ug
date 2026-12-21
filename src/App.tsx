import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  BookOpen,
  Home,
  Mic,
  Phone,
  Scale,
  Settings,
  WifiOff,
} from 'lucide-react';
import { ContactsView } from './components/ContactsView';
import { HomeView } from './components/HomeView';
import { LawView } from './components/LawView';
import { LockScreen } from './components/LockScreen';
import { RecordView } from './components/RecordView';
import { RightsView } from './components/RightsView';
import { SettingsView } from './components/SettingsView';
import { ShareModal } from './components/ShareModal';
import { SosOverlay } from './components/SosOverlay';
import {
  BUILDER_INFO,
  CONSTITUTION_ARTICLES,
  DEFAULT_VOICE_KEYWORDS,
  LEGAL_DISCLAIMER,
  RIGHTS_SCENARIOS,
  UGANDA_HOTLINES,
  UI_COPY,
} from './data/content';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { alarmEngine } from './lib/audioEngine';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from './lib/firebase';
import { clearAllAudioBlobs } from './lib/recordingStore';
import { clearPinLockout } from './lib/security';
import {
  getSpeechRecognitionConstructor,
  type SpeechRecognitionInstance,
} from './lib/speech';
import { fetchLocalWeatherAlerts, getCachedWeather } from './lib/weather';
import type {
  AlarmLevel,
  AppTab,
  EmergencyContact,
  RecordingEntry,
  SafetySettings,
  SecurityLockState,
  SosAlertEntry,
  WeatherAlertState,
} from './types/app';

const STORAGE_KEYS = {
  settings: 'ddembe_settings_v1',
  steps: 'ddembe_completed_steps_v1',
  bookmarks: 'ddembe_bookmarks_v1',
  contacts: 'ddembe_contacts_v1',
  recordings: 'ddembe_recordings_v1',
  alerts: 'ddembe_alerts_v1',
  security: 'ddembe_security_v1',
  lastReminder: 'ddembe_last_reminder_date',
};

const DEFAULT_SETTINGS: SafetySettings = {
  language: 'en',
  theme: 'dark',
  alarmLevel: 'panic',
  alarmVolume: 0.5,
  voiceCommandEnabled: false,
  voiceKeywords: DEFAULT_VOICE_KEYWORDS,
  autoRecordOnSos: false,
  dailyReminderEnabled: false,
  dailyReminderTime: '08:00',
  weatherAlertsEnabled: true,
  discreetLockScreen: false,
  privacyShieldEnabled: true,
  autoLockMinutes: 5,
  speechRate: 0.95,
};

const DEFAULT_SECURITY: SecurityLockState = {
  enabled: false,
  pinHash: null,
  pinSalt: null,
  pinAlgo: 'pbkdf2-sha256',
  pinLength: 4,
  biometricEnabled: false,
  credentialId: null,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [tab, setTab] = useState<AppTab>(() => {
    try {
      const param = new URLSearchParams(window.location.search).get('tab');
      const valid: AppTab[] = ['home', 'rights', 'law', 'record', 'contacts', 'settings'];
      if (param && valid.includes(param as AppTab)) return param as AppTab;
    } catch {
      // Fall back to home
    }
    return 'home';
  });
  const [selectedScenarioId, setSelectedScenarioId] = useState(RIGHTS_SCENARIOS[0].id);
  const [settings, setSettings] = useState<SafetySettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...readStorage<Partial<SafetySettings>>(STORAGE_KEYS.settings, {}),
  }));
  const [security, setSecurity] = useState<SecurityLockState>(() => ({
    ...DEFAULT_SECURITY,
    ...readStorage<Partial<SecurityLockState>>(STORAGE_KEYS.security, {}),
  }));
  const [isLocked, setIsLocked] = useState<boolean>(() => {
    const stored = readStorage<SecurityLockState>(STORAGE_KEYS.security, DEFAULT_SECURITY);
    return !!stored.enabled && !!stored.pinHash;
  });
  const [isHiddenForPrivacy, setIsHiddenForPrivacy] = useState(false);

  const [completedSteps, setCompletedSteps] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.steps, [])
  );
  const [bookmarkedArticles, setBookmarkedArticles] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.bookmarks, [])
  );
  const [contacts, setContacts] = useState<EmergencyContact[]>(() =>
    readStorage<EmergencyContact[]>(STORAGE_KEYS.contacts, [])
  );
  const [recordings, setRecordings] = useState<RecordingEntry[]>(() =>
    readStorage<RecordingEntry[]>(STORAGE_KEYS.recordings, [])
  );
  const [alertLogs, setAlertLogs] = useState<SosAlertEntry[]>(() =>
    readStorage<SosAlertEntry[]>(STORAGE_KEYS.alerts, [])
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [weather, setWeather] = useState<WeatherAlertState | null>(() => getCachedWeather());
  const [showShareModal, setShowShareModal] = useState(false);
  const [toast, setToast] = useState<string>('');

  // SOS Overlay State
  const [sosOpen, setSosOpen] = useState(false);
  const [sosTrigger, setSosTrigger] = useState<'button' | 'voice' | 'test'>('button');
  const [sosLevel, setSosLevel] = useState<AlarmLevel>(settings.alarmLevel);
  const [sosCoords, setSosCoords] = useState<{ lat: string; lon: string } | null>(null);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  const [autoRecordSignal, setAutoRecordSignal] = useState(0);

  // Voice SOS Recognition
  const [voiceListening, setVoiceListening] = useState(false);
  const voiceRef = useRef<SpeechRecognitionInstance | null>(null);
  const voiceSupported = !!getSpeechRecognitionConstructor();

  const totalChecklistCount = RIGHTS_SCENARIOS.reduce((acc, s) => acc + s.checklist.length, 0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  }, []);

  // Sync Tailwind dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#090C10' : '#F8FAFC');
    }
  }, [settings.theme]);

  // Persist local offline-first state
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.steps, JSON.stringify(completedSteps));
  }, [completedSteps]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedArticles));
  }, [bookmarkedArticles]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(contacts));
  }, [contacts]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recordings, JSON.stringify(recordings));
  }, [recordings]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alertLogs));
  }, [alertLogs]);
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.security, JSON.stringify(security));
  }, [security]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Pull cloud records once authenticated & online
  useEffect(() => {
    if (!authReady || !user || !isOnline) return;
    const uid = user.uid;

    const loadCloudData = async () => {
      // Contacts
      const contactsPath = `users/${uid}/contacts`;
      try {
        const snap = await getDocs(
          query(
            collection(db, contactsPath),
            where('ownerId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          )
        );
        if (!snap.empty) {
          const remote: EmergencyContact[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name || ''),
              phone: String(data.phone || ''),
              relationship: String(data.relationship || 'Family'),
              isPrimary: Boolean(data.isPrimary),
              syncStatus: 'synced',
              createdAt: data.createdAt?.toMillis?.() || Date.now(),
            };
          });
          setContacts((prev) => {
            const byId = new Map<string, EmergencyContact>();
            remote.forEach((c) => byId.set(c.id, c));
            prev.forEach((c) => {
              if (!byId.has(c.id)) byId.set(c.id, c);
            });
            return Array.from(byId.values());
          });
        }
      } catch (err) {
        console.warn('Cloud contacts load skipped:', err);
      }

      // Recording metadata
      const recPath = `users/${uid}/recordings`;
      try {
        const snap = await getDocs(
          query(
            collection(db, recPath),
            where('ownerId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          )
        );
        if (!snap.empty) {
          const remoteRecs: RecordingEntry[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || 'Recording'),
              scenario: String(data.scenario || 'street-stop'),
              durationSec: Number(data.durationSec || 0),
              sizeBytes: Number(data.sizeBytes || 0),
              mimeType: String(data.mimeType || 'audio/webm'),
              sha256: String(data.sha256 || ''),
              notes: String(data.notes || ''),
              latitude: String(data.latitude || ''),
              longitude: String(data.longitude || ''),
              backupStatus: 'synced',
              createdAt: data.createdAt?.toMillis?.() || Date.now(),
            };
          });
          setRecordings((prev) => {
            const byId = new Map<string, RecordingEntry>();
            remoteRecs.forEach((r) => byId.set(r.id, r));
            prev.forEach((r) => {
              if (!byId.has(r.id)) byId.set(r.id, r);
            });
            return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
          });
        }
      } catch (err) {
        console.warn('Cloud recordings load skipped:', err);
      }

      // Profile / checklist progress
      try {
        const profileRef = doc(db, 'users', uid, 'settings', 'profile');
        const profileSnap = await getDoc(profileRef);
        if (profileSnap.exists()) {
          const p = profileSnap.data();
          if (Array.isArray(p.completedSteps)) {
            setCompletedSteps((prev) => Array.from(new Set([...prev, ...p.completedSteps.map(String)])));
          }
          if (Array.isArray(p.bookmarkedArticles)) {
            setBookmarkedArticles((prev) =>
              Array.from(new Set([...prev, ...p.bookmarkedArticles.map(String)]))
            );
          }
        }
      } catch (err) {
        console.warn('Cloud profile load skipped:', err);
      }

      // SOS Alert Logs
      const alertsPath = `users/${uid}/alerts`;
      try {
        const snap = await getDocs(
          query(
            collection(db, alertsPath),
            where('ownerId', '==', uid),
            orderBy('createdAt', 'desc'),
            limit(50)
          )
        );
        if (!snap.empty) {
          const remoteAlerts: SosAlertEntry[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              level: (data.level as AlarmLevel) || 'panic',
              trigger: (data.trigger as 'button' | 'voice' | 'test') || 'button',
              message: String(data.message || ''),
              latitude: String(data.latitude || ''),
              longitude: String(data.longitude || ''),
              recipientCount: Number(data.recipientCount || 0),
              createdAt: data.createdAt?.toMillis?.() || Date.now(),
              syncStatus: 'synced',
            };
          });
          setAlertLogs((prev) => {
            const byId = new Map<string, SosAlertEntry>();
            remoteAlerts.forEach((a) => byId.set(a.id, a));
            prev.forEach((a) => {
              if (!byId.has(a.id)) byId.set(a.id, a);
            });
            return Array.from(byId.values())
              .sort((a, b) => b.createdAt - a.createdAt)
              .slice(0, 50);
          });
        }
      } catch (err) {
        console.warn('Cloud alert logs load skipped:', err);
      }
    };

    void loadCloudData();
  }, [authReady, user, isOnline]);

  // Real idle auto-lock timer when passcode lock is enabled
  useEffect(() => {
    if (!security.enabled || isLocked || settings.autoLockMinutes <= 0) return;
    let timerId = 0;
    const resetTimer = () => {
      window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        setIsLocked(true);
      }, settings.autoLockMinutes * 60 * 1000);
    };
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((ev) => window.addEventListener(ev, resetTimer, { passive: true }));
    resetTimer();
    return () => {
      window.clearTimeout(timerId);
      events.forEach((ev) => window.removeEventListener(ev, resetTimer));
    };
  }, [security.enabled, isLocked, settings.autoLockMinutes]);

  // Privacy screen shield when switching apps / locking device
  useEffect(() => {
    if (settings.privacyShieldEnabled === false) {
      setIsHiddenForPrivacy(false);
      return;
    }
    const handleVisibility = () => {
      setIsHiddenForPrivacy(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [settings.privacyShieldEnabled]);

  // Debounced sync of profile/checklists to Firestore
  const saveProfileToCloud = useCallback(
    async (nextSettings: SafetySettings, nextSteps: string[], nextBookmarks: string[]) => {
      if (!user || !isOnline) return;
      const path = `users/${user.uid}/settings/profile`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          language: nextSettings.language,
          theme: nextSettings.theme,
          alarmLevel: nextSettings.alarmLevel,
          voiceCommandEnabled: nextSettings.voiceCommandEnabled,
          voiceKeywords: nextSettings.voiceKeywords.slice(0, 8),
          autoRecordOnSos: nextSettings.autoRecordOnSos,
          dailyReminderTime: nextSettings.dailyReminderTime.slice(0, 10),
          completedSteps: nextSteps.slice(0, 80),
          bookmarkedArticles: nextBookmarks.slice(0, 40),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [user, isOnline]
  );

  // Weather alerts fetcher (Open-Meteo real API)
  const refreshWeather = useCallback(async () => {
    if (!isOnline) return;
    try {
      let lat: number | undefined;
      let lon: number | undefined;
      if (navigator.geolocation) {
        try {
          const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
            navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 4000 })
          );
          lat = pos.coords.latitude;
          lon = pos.coords.longitude;
        } catch {
          // Fall back to Kampala
        }
      }
      const next = await fetchLocalWeatherAlerts(lat, lon);
      setWeather(next);
      if (
        settings.weatherAlertsEnabled &&
        next.severity === 'severe' &&
        typeof Notification !== 'undefined' &&
        Notification.permission === 'granted' &&
        next.alerts.length > 0
      ) {
        new Notification('Ddembe — Severe Weather Alert', {
          body: next.alerts[0][settings.language],
          icon: '/pwa-192x192.png',
        });
      }
    } catch {
      // Keep cached weather
    }
  }, [isOnline, settings.weatherAlertsEnabled, settings.language]);

  useEffect(() => {
    void refreshWeather();
  }, [refreshWeather]);

  // Daily reminder checker while app is open
  useEffect(() => {
    if (!settings.dailyReminderEnabled) return;
    const interval = window.setInterval(() => {
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const today = now.toISOString().slice(0, 10);
      if (hhmm === settings.dailyReminderTime && localStorage.getItem(STORAGE_KEYS.lastReminder) !== today) {
        localStorage.setItem(STORAGE_KEYS.lastReminder, today);
        new Notification('Ddembe — Daily Safety Check-In', {
          body:
            settings.language === 'lg'
              ? 'Jjukira okukebera nnamba zo ez’amangu ne Ssemateeka wo.'
              : 'Take a moment to review your emergency contacts and offline rights guides.',
          icon: '/pwa-192x192.png',
        });
      }
    }, 30000);
    return () => window.clearInterval(interval);
  }, [settings.dailyReminderEnabled, settings.dailyReminderTime, settings.language]);

  // Trigger SOS Panic Flow
  const handleTriggerSos = useCallback(
    (trigger: 'button' | 'voice' | 'test', overrideLevel?: AlarmLevel) => {
      const level = overrideLevel || settings.alarmLevel;
      setSosTrigger(trigger);
      setSosLevel(level);
      setSosOpen(true);

      alarmEngine.start(level, settings.alarmVolume, true);
      setIsAlarmPlaying(true);

      if (settings.autoRecordOnSos && trigger !== 'test') {
        setAutoRecordSignal((n) => n + 1);
      }

      const logAlert = async (lat: string, lon: string) => {
        const id = `sos_${Date.now()}`;
        const entry: SosAlertEntry = {
          id,
          level,
          trigger,
          message: `SOS alert triggered (${trigger}) with ${contacts.length} contacts`,
          latitude: lat,
          longitude: lon,
          recipientCount: contacts.length,
          createdAt: Date.now(),
          syncStatus: user && isOnline ? 'synced' : 'local-only',
        };
        setAlertLogs((prev) => [entry, ...prev].slice(0, 50));

        if (user && isOnline) {
          const path = `users/${user.uid}/alerts/${id}`;
          try {
            await setDoc(doc(db, path), {
              ownerId: user.uid,
              level,
              trigger,
              message: entry.message.slice(0, 500),
              latitude: lat.slice(0, 32),
              longitude: lon.slice(0, 32),
              recipientCount: entry.recipientCount,
              createdAt: serverTimestamp(),
            });
          } catch (err) {
            console.warn('Alert log cloud sync failed:', err);
          }
        }
      };

      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const lat = pos.coords.latitude.toFixed(5);
            const lon = pos.coords.longitude.toFixed(5);
            setSosCoords({ lat, lon });
            void logAlert(lat, lon);
          },
          () => {
            void logAlert('', '');
          },
          { enableHighAccuracy: true, timeout: 6000 }
        );
      } else {
        void logAlert('', '');
      }
    },
    [settings.alarmLevel, settings.alarmVolume, settings.autoRecordOnSos, contacts.length, user, isOnline]
  );

  // Voice-activated panic listener
  const stopVoiceListening = useCallback(() => {
    try {
      voiceRef.current?.stop();
    } catch {
      // Ignore
    }
    voiceRef.current = null;
    setVoiceListening(false);
  }, []);

  const toggleVoiceListening = useCallback(() => {
    if (voiceListening) {
      stopVoiceListening();
      return;
    }
    const SpeechRec = getSpeechRecognitionConstructor();
    if (!SpeechRec) {
      showToast(
        settings.language === 'lg'
          ? 'Browser eno tewagira Voice SOS.'
          : 'Voice recognition is not supported in this browser.'
      );
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = settings.language === 'lg' ? 'en-UG' : 'en-US';
      rec.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        const transcript = String(last?.[0]?.transcript || '').toLowerCase();
        if (settings.voiceKeywords.some((kw) => kw && transcript.includes(kw.toLowerCase()))) {
          stopVoiceListening();
          handleTriggerSos('voice');
        }
      };
      rec.onerror = () => {
        setVoiceListening(false);
      };
      rec.onend = () => {
        setVoiceListening(false);
      };
      rec.start();
      voiceRef.current = rec;
      setVoiceListening(true);
      showToast(
        settings.language === 'lg'
          ? 'Voice SOS etandise. Yogera “Nnyamba” oba “Emergency”.'
          : 'Voice SOS listening for trigger keywords.'
      );
    } catch {
      setVoiceListening(false);
      showToast(
        settings.language === 'lg'
          ? 'Kiriza olukusa lwa mayikolofooni.'
          : 'Please allow microphone access to enable Voice SOS.'
      );
    }
  }, [voiceListening, settings.language, settings.voiceKeywords, stopVoiceListening, handleTriggerSos, showToast]);

  const handleUpdateSettings = (patch: Partial<SafetySettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveProfileToCloud(next, completedSteps, bookmarkedArticles);
      return next;
    });
  };

  const handleToggleStep = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = prev.includes(stepId) ? prev.filter((id) => id !== stepId) : [...prev, stepId];
      void saveProfileToCloud(settings, next, bookmarkedArticles);
      return next;
    });
  };

  const handleResetScenario = (scenarioId: string) => {
    const scenario = RIGHTS_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    const ids = new Set(scenario.checklist.map((c) => c.id));
    setCompletedSteps((prev) => {
      const next = prev.filter((id) => !ids.has(id));
      void saveProfileToCloud(settings, next, bookmarkedArticles);
      return next;
    });
  };

  const handleToggleBookmark = (articleId: string) => {
    setBookmarkedArticles((prev) => {
      const next = prev.includes(articleId) ? prev.filter((id) => id !== articleId) : [...prev, articleId];
      void saveProfileToCloud(settings, completedSteps, next);
      return next;
    });
  };

  const handleAddContact = async (contact: Omit<EmergencyContact, 'id'>) => {
    const id = `cnt_${Date.now()}`;
    const newItem: EmergencyContact = {
      ...contact,
      id,
      syncStatus: user && isOnline ? 'synced' : 'local-only',
    };
    setContacts((prev) => [newItem, ...prev]);

    if (user && isOnline) {
      const path = `users/${user.uid}/contacts/${id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          name: newItem.name.slice(0, 80),
          phone: newItem.phone.slice(0, 30),
          relationship: newItem.relationship.slice(0, 40),
          isPrimary: Boolean(newItem.isPrimary),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
    showToast(settings.language === 'lg' ? 'Omuntu atereseddwa.' : 'Emergency contact saved.');
  };

  const handleDeleteContact = async (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
    if (user && isOnline) {
      const path = `users/${user.uid}/contacts/${id}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const handleSetPrimary = async (id: string) => {
    setContacts((prev) => prev.map((c) => ({ ...c, isPrimary: c.id === id })));
    if (user && isOnline) {
      try {
        for (const c of contacts) {
          await setDoc(
            doc(db, `users/${user.uid}/contacts/${c.id}`),
            {
              ownerId: user.uid,
              name: c.name.slice(0, 80),
              phone: c.phone.slice(0, 30),
              relationship: c.relationship.slice(0, 40),
              isPrimary: c.id === id,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          );
        }
      } catch (err) {
        console.warn('Primary contact sync skipped:', err);
      }
    }
  };

  const handleShareLocationToContact = (contact: EmergencyContact) => {
    const openSms = (locText: string) => {
      const msg =
        settings.language === 'lg'
          ? `Ndi mu kifo kino: ${locText}. Mba nneetaaga obuyambi oba okukwata amawulire.`
          : `Sharing my live location from Ddembe: ${locText}.`;
      window.location.href = `sms:${contact.phone.replace(/[^+0-9]/g, '')}?body=${encodeURIComponent(msg)}`;
    };
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) =>
          openSms(
            `https://maps.google.com/?q=${pos.coords.latitude.toFixed(5)},${pos.coords.longitude.toFixed(5)}`
          ),
        () => openSms('Location unavailable — please call me')
      );
    } else {
      openSms('Location unavailable — please call me');
    }
  };

  const handleSaveRecording = async (entry: RecordingEntry) => {
    setRecordings((prev) => [entry, ...prev]);
    if (user && isOnline) {
      const path = `users/${user.uid}/recordings/${entry.id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          title: entry.title.slice(0, 120),
          scenario: entry.scenario.slice(0, 60),
          durationSec: entry.durationSec,
          sizeBytes: entry.sizeBytes,
          mimeType: entry.mimeType.slice(0, 60),
          sha256: entry.sha256.slice(0, 128),
          notes: entry.notes.slice(0, 1000),
          latitude: entry.latitude.slice(0, 32),
          longitude: entry.longitude.slice(0, 32),
          backupStatus: 'synced',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(
          settings.language === 'lg'
            ? 'Amaloboozi gaterekeddwa ne hash ku cloud.'
            : 'Recording saved offline & metadata backed up to cloud.'
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    } else {
      showToast(
        settings.language === 'lg'
          ? 'Amaloboozi gaterekeddwa ku ssimu yo.'
          : 'Recording saved offline in your device vault.'
      );
    }
  };

  const handleDeleteRecording = async (id: string) => {
    setRecordings((prev) => prev.filter((r) => r.id !== id));
    if (user && isOnline) {
      const path = `users/${user.uid}/recordings/${id}`;
      try {
        await deleteDoc(doc(db, path));
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    }
  };

  const handleSyncPendingRecordings = async () => {
    if (!user || !isOnline) return;
    const pending = recordings.filter((r) => r.backupStatus === 'local-only');
    for (const entry of pending) {
      const path = `users/${user.uid}/recordings/${entry.id}`;
      try {
        await setDoc(doc(db, path), {
          ownerId: user.uid,
          title: entry.title.slice(0, 120),
          scenario: entry.scenario.slice(0, 60),
          durationSec: entry.durationSec,
          sizeBytes: entry.sizeBytes,
          mimeType: entry.mimeType.slice(0, 60),
          sha256: entry.sha256.slice(0, 128),
          notes: entry.notes.slice(0, 1000),
          latitude: entry.latitude.slice(0, 32),
          longitude: entry.longitude.slice(0, 32),
          backupStatus: 'synced',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    }
    setRecordings((prev) => prev.map((r) => ({ ...r, backupStatus: 'synced' })));
    showToast(
      settings.language === 'lg'
        ? `Fayiro ${pending.length} ziteekeddwa ku cloud.`
        : `Synced ${pending.length} recording metadata item(s) to cloud.`
    );
  };

  const handleClearAllRecordings = async () => {
    const existingIds = recordings.map((r) => r.id);
    await clearAllAudioBlobs();
    setRecordings([]);
    if (user && isOnline) {
      for (const id of existingIds) {
        try {
          await deleteDoc(doc(db, `users/${user.uid}/recordings/${id}`));
        } catch (err) {
          console.warn('Cloud recording delete skipped:', err);
        }
      }
    }
    showToast(
      settings.language === 'lg' ? 'Amaloboozi gonna gasiimuuddwa.' : 'All recordings cleared.'
    );
  };

  const handleDeleteAlert = async (id: string) => {
    setAlertLogs((prev) => prev.filter((a) => a.id !== id));
    if (user && isOnline) {
      try {
        await deleteDoc(doc(db, `users/${user.uid}/alerts/${id}`));
      } catch (err) {
        console.warn('Cloud alert delete skipped:', err);
      }
    }
  };

  const handleClearAlertHistory = async () => {
    const ids = alertLogs.map((a) => a.id);
    setAlertLogs([]);
    if (user && isOnline) {
      for (const id of ids) {
        try {
          await deleteDoc(doc(db, `users/${user.uid}/alerts/${id}`));
        } catch (err) {
          console.warn('Cloud alert clear skipped:', err);
        }
      }
    }
    showToast(
      settings.language === 'lg' ? 'Ebyafaayo bya SOS bisiimuuddwa.' : 'Alert history cleared.'
    );
  };

  const handleResetDeviceVault = async () => {
    alarmEngine.stop();
    stopVoiceListening();
    await clearAllAudioBlobs();
    clearPinLockout();
    setContacts([]);
    setRecordings([]);
    setAlertLogs([]);
    setCompletedSteps([]);
    setBookmarkedArticles([]);
    setSecurity(DEFAULT_SECURITY);
    setIsLocked(false);
    Object.values(STORAGE_KEYS).forEach((key) => localStorage.removeItem(key));
    localStorage.removeItem('ddembe_offline_pack_v1');
    showToast(
      settings.language === 'lg'
        ? 'Data yonna ey’oku ssimu eno esiimuuddwa.'
        : 'Device vault wiped cleanly.'
    );
  };

  const handleDownloadOfflinePack = async (): Promise<string> => {
    try {
      const payload = JSON.stringify({
        updatedAt: new Date().toISOString(),
        builder: BUILDER_INFO,
        disclaimer: LEGAL_DISCLAIMER,
        scenarios: RIGHTS_SCENARIOS,
        constitution: CONSTITUTION_ARTICLES,
        hotlines: UGANDA_HOTLINES,
      });
      localStorage.setItem('ddembe_offline_pack_v1', payload);
      if ('caches' in window) {
        const cache = await caches.open('ddembe-offline-pack-v1');
        await cache.put(
          '/offline-guides.json',
          new Response(payload, { headers: { 'Content-Type': 'application/json' } })
        );
        try {
          await cache.addAll([
            '/assets/aistudio/applogo_19ce975c.webp',
            '/assets/aistudio/3_57faedcd.webp',
            '/assets/aistudio/4_76b18f74.webp',
            '/pwa-192x192.png',
          ]);
        } catch {
          // Non-fatal if an image cannot be pre-cached on this connection
        }
      }
      const sizeKb = (new Blob([payload]).size / 1024).toFixed(1);
      return settings.language === 'lg'
        ? `Ebitabo byonna biterekeddwa (${sizeKb} KB). Bikola awatali yintaneeti.`
        : `Offline pack saved (${sizeKb} KB): all English & Luganda guides, Constitution articles, and Uganda hotlines ready without cellular service.`;
    } catch {
      return settings.language === 'lg'
        ? 'Ebitabo biterekeddwa mu memory ya browser.'
        : 'Offline pack ready in local storage.';
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      showToast(settings.language === 'lg' ? 'Oyingidde ne Google.' : 'Signed in. Cloud backup active.');
    } catch {
      showToast(
        settings.language === 'lg' ? 'Okuyingira kusaziddwamu.' : 'Sign-in was cancelled or blocked.'
      );
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    showToast(settings.language === 'lg' ? 'Ofulumye mu cloud.' : 'Signed out. Offline data stays on device.');
  };

  const handleNavigate = (nextTab: AppTab, scenarioId?: string) => {
    if (scenarioId) setSelectedScenarioId(scenarioId);
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isLocked && security.enabled) {
    return (
      <LockScreen
        security={security}
        language={settings.language}
        discreetMode={settings.discreetLockScreen}
        weather={weather}
        onUnlock={() => setIsLocked(false)}
        onUpgradeSecurity={(next) => setSecurity(next)}
      />
    );
  }

  const navItems: { id: AppTab; label: string; icon: typeof Home }[] = [
    { id: 'home', label: UI_COPY.nav.home[settings.language], icon: Home },
    { id: 'rights', label: UI_COPY.nav.rights[settings.language], icon: BookOpen },
    { id: 'law', label: UI_COPY.nav.law[settings.language], icon: Scale },
    { id: 'record', label: UI_COPY.nav.record[settings.language], icon: Mic },
    { id: 'contacts', label: UI_COPY.nav.contacts[settings.language], icon: Phone },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#090C10] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Navigation Bar (56px mobile height) */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/85 dark:bg-[#090C10]/85 backdrop-blur-md border-b border-slate-200 dark:border-[#1E2733]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Logo + Stacked Wordmark */}
          <button
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group"
            aria-label="Ddembe — Uganda yaffe Home"
          >
            <img
              src="/assets/aistudio/applogo_19ce975c.webp"
              alt="Ddembe logo"
              className="w-9 h-9 rounded-lg object-cover bg-black border border-slate-200 dark:border-[#26303D] shrink-0 transition-transform group-hover:scale-105"
            />
            <span className="flex flex-col text-left leading-none">
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                Ddembe
              </span>
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
                Uganda yaffe
              </span>
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Text Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  tab === item.id
                    ? 'border-amber-500 text-slate-900 dark:text-white'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <button
            onClick={() => handleNavigate('settings')}
            className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
              tab === 'settings'
                ? 'bg-amber-500 text-slate-950'
                : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 hover:opacity-90'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            {UI_COPY.nav.settings[settings.language]}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-24 md:pb-12">
        {tab === 'home' && (
          <HomeView
            language={settings.language}
            onSelectLanguage={(language) => handleUpdateSettings({ language })}
            onTriggerSos={(trigger) => handleTriggerSos(trigger)}
            onNavigate={handleNavigate}
            onOpenShare={() => setShowShareModal(true)}
            completedCount={completedSteps.length}
            totalChecklistCount={totalChecklistCount}
            contactsCount={contacts.length}
            recordingsCount={recordings.length}
            bookmarkedCount={bookmarkedArticles.length}
            weather={weather}
            voiceListening={voiceListening}
            voiceSupported={voiceSupported}
            onToggleVoice={toggleVoiceListening}
            speechRate={settings.speechRate}
            isOnline={isOnline}
          />
        )}

        {tab === 'rights' && (
          <RightsView
            language={settings.language}
            selectedScenarioId={selectedScenarioId}
            onSelectScenario={setSelectedScenarioId}
            completedSteps={completedSteps}
            onToggleStep={handleToggleStep}
            onResetScenario={handleResetScenario}
            onOpenShare={() => setShowShareModal(true)}
            speechRate={settings.speechRate}
          />
        )}

        {tab === 'law' && (
          <LawView
            language={settings.language}
            bookmarkedArticles={bookmarkedArticles}
            onToggleBookmark={handleToggleBookmark}
            speechRate={settings.speechRate}
          />
        )}

        {tab === 'record' && (
          <RecordView
            language={settings.language}
            recordings={recordings}
            onSaveRecording={handleSaveRecording}
            onDeleteRecording={handleDeleteRecording}
            onSyncPendingRecordings={handleSyncPendingRecordings}
            onClearAllRecordings={handleClearAllRecordings}
            isSignedIn={!!user}
            isOnline={isOnline}
            autoStartSignal={autoRecordSignal}
          />
        )}

        {tab === 'contacts' && (
          <ContactsView
            language={settings.language}
            contacts={contacts}
            onAddContact={handleAddContact}
            onDeleteContact={handleDeleteContact}
            onSetPrimary={handleSetPrimary}
            onShareLocationToContact={handleShareLocationToContact}
          />
        )}

        {tab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            security={security}
            onUpdateSecurity={setSecurity}
            onLockNow={() => setIsLocked(true)}
            user={user}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onDownloadOfflinePack={handleDownloadOfflinePack}
            onRefreshWeather={refreshWeather}
            weather={weather}
            voiceSupported={voiceSupported}
            voiceListening={voiceListening}
            onToggleVoice={toggleVoiceListening}
            onOpenShare={() => setShowShareModal(true)}
            isOnline={isOnline}
            alertLogs={alertLogs}
            onDeleteAlert={handleDeleteAlert}
            onClearAlertHistory={handleClearAlertHistory}
            onResetDeviceVault={handleResetDeviceVault}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200 dark:border-[#1E2733] py-6">
        <div className="max-w-7xl mx-auto px-8 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/aistudio/applogo_19ce975c.webp"
              alt="Ddembe logo"
              className="w-7 h-7 rounded-md object-cover bg-black border border-slate-200 dark:border-[#26303D] shrink-0"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-semibold text-slate-900 dark:text-slate-100">Ddembe</span>
              <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                Uganda yaffe
              </span>
            </div>
            <span className="hidden lg:inline text-slate-400 dark:text-slate-500 ml-2">
              {UI_COPY.appTagline[settings.language]}
            </span>
          </div>
          <div className="flex items-center gap-4 flex-wrap justify-end">
            <a href="tel:0800355355" className="hover:text-amber-500">
              Legal Aid 0800 355 355
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:0800100766" className="hover:text-amber-500">
              UHRC 0800 100 766
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={BUILDER_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-500 font-medium text-slate-700 dark:text-slate-300"
            >
              {settings.language === 'lg' ? 'Yakolebwa' : 'Built by'} {BUILDER_INFO.name} (WhatsApp {BUILDER_INFO.phoneDisplay})
            </a>
            <span aria-hidden="true">·</span>
            <button onClick={() => handleNavigate('settings')} className="hover:text-amber-500">
              {settings.language === 'lg' ? 'Amateeka' : 'Legal notice'}
            </button>
            <span aria-hidden="true">·</span>
            <button onClick={() => setShowShareModal(true)} className="hover:text-amber-500">
              {settings.language === 'lg' ? 'Gabana' : 'Share'}
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (64px height, 56 + 64 = 120px total sticky < 15% mobile viewport) */}
      <nav
        aria-label="Primary navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/90 dark:bg-[#090C10]/90 backdrop-blur-md border-t border-slate-200 dark:border-[#1E2733] grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavigate(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-1 transition-colors ${
                active ? 'text-amber-500' : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium tracking-tight truncate max-w-full px-1">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Non-intrusive Offline Toast Banner */}
      {!isOnline && (
        <div className="fixed bottom-20 md:bottom-4 left-4 z-40 flex items-center gap-2 rounded-xl bg-amber-600 text-white px-3.5 py-2 text-xs font-medium shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          {settings.language === 'lg'
            ? 'Tewali yintaneeti — ebiterekeddwa bikola'
            : 'Offline mode — cached guides active'}
        </div>
      )}

      {/* Action Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed top-18 right-4 z-50 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] text-slate-900 dark:text-slate-100 px-4 py-2.5 text-xs font-medium shadow-xl max-w-xs"
        >
          {toast}
        </div>
      )}

      {/* SOS Emergency Overlay */}
      {sosOpen && (
        <SosOverlay
          language={settings.language}
          level={sosLevel}
          trigger={sosTrigger}
          coords={sosCoords}
          contacts={contacts}
          isAlarmPlaying={isAlarmPlaying}
          isRecording={autoRecordSignal > 0 && settings.autoRecordOnSos}
          onStopAlarm={() => {
            alarmEngine.stop();
            setIsAlarmPlaying(false);
          }}
          onClose={() => {
            alarmEngine.stop();
            setIsAlarmPlaying(false);
            setSosOpen(false);
          }}
          onTriggerLevel={(lvl) => {
            setSosLevel(lvl);
            alarmEngine.start(lvl, settings.alarmVolume, true);
            setIsAlarmPlaying(true);
          }}
        />
      )}

      {/* Social Sharing Modal */}
      {showShareModal && (
        <ShareModal
          language={settings.language}
          completedCount={completedSteps.length}
          totalCount={totalChecklistCount}
          bookmarkedCount={bookmarkedArticles.length}
          onClose={() => setShowShareModal(false)}
        />
      )}

      {/* Privacy Screen Shield (protects content in app switchers) */}
      {isHiddenForPrivacy && settings.privacyShieldEnabled !== false && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[100] bg-[#090C10] flex flex-col items-center justify-center gap-3 text-slate-200"
        >
          <img
            src="/assets/aistudio/applogo_19ce975c.webp"
            alt=""
            className="w-16 h-16 rounded-2xl object-cover bg-black border border-[#26303D]"
          />
          <div className="text-center leading-tight">
            <p className="text-lg font-bold tracking-tight">Ddembe</p>
            <p className="text-xs font-semibold text-amber-400">Uganda yaffe</p>
          </div>
        </div>
      )}
    </div>
  );
}
