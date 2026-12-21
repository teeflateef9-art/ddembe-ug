import React, { useEffect, useRef, useState } from 'react';
import {
  Cloud,
  CloudUpload,
  Download,
  HardDrive,
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
} from 'lucide-react';
import { RIGHTS_SCENARIOS } from '../data/content';
import {
  deleteAudioBlob,
  getAudioBlob,
  hashBlobSha256,
  saveAudioBlob,
} from '../lib/recordingStore';
import type { Language, RecordingEntry } from '../types/app';

interface RecordViewProps {
  language: Language;
  recordings: RecordingEntry[];
  onSaveRecording: (entry: RecordingEntry) => Promise<void>;
  onDeleteRecording: (id: string) => Promise<void>;
  onSyncPendingRecordings: () => Promise<void>;
  onClearAllRecordings: () => Promise<void>;
  isSignedIn: boolean;
  isOnline: boolean;
  autoStartSignal: number;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const RecordView: React.FC<RecordViewProps> = ({
  language,
  recordings,
  onSaveRecording,
  onDeleteRecording,
  onSyncPendingRecordings,
  onClearAllRecordings,
  isSignedIn,
  isOnline,
  autoStartSignal,
}) => {
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused'>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [scenario, setScenario] = useState('street-stop');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [levels, setLevels] = useState<number[]>(() => Array(20).fill(10));
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [audioUrls, setAudioUrls] = useState<Record<string, string>>({});
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const elapsedRef = useRef(0);
  const lastAutoSignalRef = useRef(0);
  const audioElemRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlsRef = useRef<Record<string, string>>({});

  useEffect(() => {
    audioUrlsRef.current = audioUrls;
  }, [audioUrls]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close().catch(() => {});
      Object.values(audioUrlsRef.current).forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  const stopVisualizer = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setLevels(Array(20).fill(10));
  };

  const startRecording = async () => {
    setError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError(
        language === 'lg'
          ? 'Browser eno tewagira kukwata amaloboozi.'
          : 'Audio recording is not supported in this browser.'
      );
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stopVisualizer();
        stream.getTracks().forEach((t) => t.stop());
        if (audioCtxRef.current) {
          audioCtxRef.current.close().catch(() => {});
          audioCtxRef.current = null;
        }
        const blobType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        const durationSec = Math.max(1, elapsedRef.current);
        const id = `rec_${Date.now()}`;
        await saveAudioBlob(id, blob);
        const sha256 = await hashBlobSha256(blob);

        let lat = '';
        let lon = '';
        if (navigator.geolocation) {
          try {
            const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
              navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 3000 })
            );
            lat = pos.coords.latitude.toFixed(5);
            lon = pos.coords.longitude.toFixed(5);
          } catch {
            // Optional GPS
          }
        }

        const scenarioObj = RIGHTS_SCENARIOS.find((s) => s.id === scenario);
        const entry: RecordingEntry = {
          id,
          title: `${scenarioObj ? scenarioObj.title[language] : 'Incident'} · ${new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`,
          scenario,
          durationSec,
          sizeBytes: blob.size,
          mimeType: blobType,
          sha256,
          notes: notes.trim(),
          latitude: lat,
          longitude: lon,
          createdAt: Date.now(),
          backupStatus: isSignedIn && isOnline ? 'synced' : 'local-only',
        };
        await onSaveRecording(entry);
        setNotes('');
        elapsedRef.current = 0;
        setElapsed(0);
      };

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const bars = Array.from({ length: 20 }).map((_, i) => {
          const val = dataArray[i % dataArray.length] || 0;
          return Math.max(8, Math.round((val / 255) * 100));
        });
        setLevels(bars);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();

      recorder.start(1000);
      elapsedRef.current = 0;
      setElapsed(0);
      setStatus('recording');
      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch {
      setError(
        language === 'lg'
          ? 'Teetusobola kukozesa mayikolofooni. Kiriza olukusa mu browser yo.'
          : 'Microphone access was denied or unavailable. Please allow microphone permission to record.'
      );
      setStatus('idle');
    }
  };

  useEffect(() => {
    if (autoStartSignal > 0 && autoStartSignal !== lastAutoSignalRef.current && status === 'idle') {
      lastAutoSignalRef.current = autoStartSignal;
      void startRecording();
    }
  }, [autoStartSignal, status]);

  const togglePause = () => {
    const rec = recorderRef.current;
    if (!rec) return;
    if (status === 'recording') {
      rec.pause();
      if (timerRef.current) window.clearInterval(timerRef.current);
      setStatus('paused');
    } else if (status === 'paused') {
      rec.resume();
      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
      setStatus('recording');
    }
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
    setStatus('idle');
  };

  const handlePlay = async (entry: RecordingEntry) => {
    if (playingId === entry.id) {
      audioElemRef.current?.pause();
      setPlayingId(null);
      return;
    }
    let url = audioUrls[entry.id];
    if (!url) {
      const blob = await getAudioBlob(entry.id);
      if (!blob) {
        setError(
          language === 'lg'
            ? 'Fayiro y’amaloboozi eno eri ku ssimu eyo gy’ewakwatiramu.'
            : 'Audio file is stored locally on the device where it was recorded.'
        );
        return;
      }
      url = URL.createObjectURL(blob);
      setAudioUrls((prev) => ({ ...prev, [entry.id]: url }));
    }
    if (audioElemRef.current) {
      audioElemRef.current.src = url;
      void audioElemRef.current.play();
      setPlayingId(entry.id);
    }
  };

  const handleDownload = async (entry: RecordingEntry) => {
    const blob = await getAudioBlob(entry.id);
    if (!blob) return;
    const ext = entry.mimeType.includes('mp4') ? 'm4a' : 'webm';
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entry.id}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (entry: RecordingEntry) => {
    if (playingId === entry.id) {
      audioElemRef.current?.pause();
      setPlayingId(null);
    }
    if (audioUrls[entry.id]) {
      URL.revokeObjectURL(audioUrls[entry.id]);
      setAudioUrls((prev) => {
        const next = { ...prev };
        delete next[entry.id];
        return next;
      });
    }
    await deleteAudioBlob(entry.id);
    await onDeleteRecording(entry.id);
  };

  const pendingSyncCount = recordings.filter((r) => r.backupStatus === 'local-only').length;

  return (
    <div className="space-y-6">
      <audio ref={audioElemRef} onEnded={() => setPlayingId(null)} className="hidden" />

      <div className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {language === 'lg' ? 'Okukwata amaloboozi' : 'Discreet Audio Evidence'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {language === 'lg'
            ? 'Amaloboozi gaterekebwa ku ssimu yo mu kyama (IndexedDB) ne SHA-256 hash ku cloud.'
            : 'Audio stays safe offline in your device vault while incident metadata and SHA-256 integrity hashes back up automatically when signed in.'}
        </p>
      </div>

      {/* Recorder Console */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {status === 'recording'
                ? language === 'lg'
                  ? 'Ekwata amaloboozi kati'
                  : 'Recording active'
                : status === 'paused'
                ? language === 'lg'
                  ? 'Eyimiriziddwa katono'
                  : 'Paused'
                : language === 'lg'
                ? 'Etegekeddwa okukwata'
                : 'Ready to record'}
            </p>
            <div className="font-mono text-4xl sm:text-5xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-slate-100">
              {formatDuration(elapsed)}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {status === 'idle' ? (
              <button
                onClick={startRecording}
                className="min-h-[52px] px-6 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-sm flex items-center gap-2.5 transition-colors whitespace-nowrap"
              >
                <Mic className="w-5 h-5" />
                {language === 'lg' ? 'Tandika okukwata' : 'Start Recording'}
              </button>
            ) : (
              <>
                <button
                  onClick={togglePause}
                  className="min-h-[52px] px-5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-medium text-sm flex items-center gap-2 whitespace-nowrap"
                >
                  {status === 'recording' ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {status === 'recording'
                    ? language === 'lg'
                      ? 'Yimiriza'
                      : 'Pause'
                    : language === 'lg'
                    ? 'Weyongere'
                    : 'Resume'}
                </button>
                <button
                  onClick={stopRecording}
                  className="min-h-[52px] px-5 rounded-xl bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap"
                >
                  <Square className="w-4 h-4 fill-current" />
                  {language === 'lg' ? 'Koma era tereka' : 'Stop & Save'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Audio Level Visualizer */}
        <div className="h-16 rounded-xl border border-slate-100 dark:border-[#1E2733] bg-slate-50 dark:bg-[#090C10] px-4 flex items-center justify-between gap-1.5">
          {levels.map((val, i) => (
            <div
              key={i}
              className={`flex-1 rounded-full transition-all duration-100 ${
                status === 'recording' ? 'bg-red-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
              style={{ height: `${Math.max(10, Math.min(92, val))}%` }}
            />
          ))}
        </div>

        {/* Scenario & Quick Note */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'lg' ? 'Ekika ky’embeera' : 'Encounter type'}
            </span>
            <select
              value={scenario}
              onChange={(e) => setScenario(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#090C10] text-sm text-slate-900 dark:text-slate-100"
            >
              {RIGHTS_SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title[language]}
                </option>
              ))}
            </select>
          </label>
          <label className="md:col-span-2 space-y-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {language === 'lg'
                ? 'Obubonero (badge, mmotoka, ekifo)'
                : 'Incident notes (officer name, badge, vehicle plate, street)'}
            </span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value.slice(0, 500))}
              placeholder={
                language === 'lg'
                  ? 'Ekyokulabirako: UPF 1234, Jinja Road...'
                  : 'Optional details saved with this recording...'
              }
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#090C10] text-sm text-slate-900 dark:text-slate-100"
            />
          </label>
        </div>

        {error && (
          <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </section>

      {/* Saved Recordings Vault */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
              {language === 'lg' ? 'Amaloboozi agaterekeddwa' : 'Saved Evidence Vault'}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {recordings.length} {language === 'lg' ? 'fayiro' : 'recordings'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {isSignedIn && isOnline && pendingSyncCount > 0 && (
              <button
                onClick={() => void onSyncPendingRecordings()}
                className="min-h-[38px] px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap"
              >
                <CloudUpload className="w-3.5 h-3.5" />
                {language === 'lg' ? `Backup (${pendingSyncCount})` : `Sync (${pendingSyncCount})`}
              </button>
            )}
            {recordings.length > 0 && !confirmClearAll && (
              <button
                onClick={() => setConfirmClearAll(true)}
                className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium text-slate-500 hover:text-red-500 hover:border-red-500/40 whitespace-nowrap"
              >
                {language === 'lg' ? 'Jjawo byonna' : 'Clear all'}
              </button>
            )}
            {confirmClearAll && (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={async () => {
                    await onClearAllRecordings();
                    setConfirmClearAll(false);
                  }}
                  className="min-h-[38px] px-3 rounded-xl bg-red-600 text-white text-xs font-semibold whitespace-nowrap"
                >
                  {language === 'lg' ? 'Kakasa okusazaamu' : 'Confirm delete'}
                </button>
                <button
                  onClick={() => setConfirmClearAll(false)}
                  className="min-h-[38px] px-3 rounded-xl border border-slate-200 dark:border-[#1E2733] text-xs font-medium whitespace-nowrap"
                >
                  {language === 'lg' ? 'Nedda' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        </div>

        {recordings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] p-10 text-center space-y-2">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {language === 'lg' ? 'Tewali maloboozi gatereseddwa' : 'No recordings yet'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'lg'
                ? 'Nyiga “Tandika okukwata” okukuuma obujulizi obw’ekyama.'
                : 'Tap Start Recording to capture tamper-hashed audio evidence offline.'}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-[#1E2733] rounded-2xl border border-slate-200 dark:border-[#1E2733] bg-white dark:bg-[#11161D] overflow-hidden">
            {recordings.map((rec) => (
              <div key={rec.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">{formatDuration(rec.durationSec)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{formatBytes(rec.sizeBytes)}</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1">
                      {rec.backupStatus === 'synced' ? (
                        <>
                          <Cloud className="w-3.5 h-3.5 text-emerald-500" />
                          {language === 'lg' ? 'Hash ku cloud' : 'Metadata synced'}
                        </>
                      ) : (
                        <>
                          <HardDrive className="w-3.5 h-3.5 text-amber-500" />
                          {language === 'lg' ? 'Ku ssimu yokka' : 'Local vault'}
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {rec.title}
                  </h3>
                  {rec.notes && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 break-words">{rec.notes}</p>
                  )}
                  <p className="font-mono text-[11px] text-slate-400 truncate">
                    {rec.sha256 ? `SHA-256: ${rec.sha256.slice(0, 16)}…` : ''}
                    {rec.latitude ? ` · GPS ${rec.latitude}, ${rec.longitude}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handlePlay(rec)}
                    className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] text-xs font-medium flex items-center gap-1.5"
                  >
                    {playingId === rec.id ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    {playingId === rec.id
                      ? language === 'lg'
                        ? 'Yimiriza'
                        : 'Pause'
                      : language === 'lg'
                      ? 'Wuliriza'
                      : 'Play'}
                  </button>
                  <button
                    onClick={() => handleDownload(rec)}
                    className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-[#1E2733] hover:bg-slate-100 dark:hover:bg-[#19202A] flex items-center justify-center"
                    aria-label="Download recording"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(rec)}
                    className="min-h-[42px] min-w-[42px] rounded-xl border border-slate-200 dark:border-[#1E2733] hover:border-red-500/50 hover:text-red-500 flex items-center justify-center"
                    aria-label="Delete recording"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
