import {
  getRecordingPermissionsAsync,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
} from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';

import { env } from '@/lib/env';
import { mealParser } from '@/services/mealParser';
import type { MealDraft } from '@/types/macros';

export type HoldToSpeakStatus = 'idle' | 'recording' | 'processing';

/** Releases shorter than this are treated as accidental taps. */
const MIN_RECORDING_MS = 400;
/** Safety cap so a stuck press never records forever. */
export const MAX_RECORDING_MS = 15_000;

interface UseHoldToSpeakOptions {
  onDraft: (draft: MealDraft) => void;
}

interface UseHoldToSpeakResult {
  status: HoldToSpeakStatus;
  elapsedMs: number;
  message: string | null;
  start: () => Promise<void>;
  stop: () => Promise<void>;
}

export function useHoldToSpeak({ onDraft }: UseHoldToSpeakOptions): UseHoldToSpeakResult {
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [status, setStatus] = useState<HoldToSpeakStatus>('idle');
  const [elapsedMs, setElapsedMs] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  const startedAtRef = useRef<number | null>(null);
  const isPressedRef = useRef(false);
  /** True when the mic failed and mock mode carries on without audio (simulators, web). */
  const noAudioRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const finish = useCallback(async () => {
    clearTimer();
    const startedAt = startedAtRef.current;
    startedAtRef.current = null;
    if (startedAt === null) {
      return;
    }
    const duration = Date.now() - startedAt;

    let audioUri: string | null = null;
    if (!noAudioRef.current) {
      try {
        await recorder.stop();
        audioUri = recorder.uri;
      } catch {
        audioUri = null;
      }
    }

    if (duration < MIN_RECORDING_MS) {
      setStatus('idle');
      setElapsedMs(0);
      setMessage('Hold the button while you talk');
      return;
    }

    setStatus('processing');
    try {
      const draft = await mealParser.parseRecording(audioUri);
      onDraft({ ...draft, audioUri });
      setMessage(null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not understand that meal');
    } finally {
      setStatus('idle');
      setElapsedMs(0);
    }
  }, [clearTimer, onDraft, recorder]);

  const start = useCallback(async () => {
    if (status !== 'idle') {
      return;
    }
    isPressedRef.current = true;
    setMessage(null);
    noAudioRef.current = false;

    try {
      const current = await getRecordingPermissionsAsync();
      if (!current.granted) {
        const requested = await requestRecordingPermissionsAsync();
        // The permission dialog interrupts the hold, so ask the user to hold again.
        setMessage(requested.granted ? 'Mic ready. Hold to talk.' : 'Microphone access is needed to log by voice');
        isPressedRef.current = false;
        return;
      }
      await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (error) {
      if (!env.isMockMode) {
        setMessage(error instanceof Error ? error.message : 'Could not start recording');
        isPressedRef.current = false;
        return;
      }
      noAudioRef.current = true;
    }

    startedAtRef.current = Date.now();
    setStatus('recording');
    setElapsedMs(0);
    timerRef.current = setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) {
        return;
      }
      const elapsed = Date.now() - startedAt;
      setElapsedMs(elapsed);
      if (elapsed >= MAX_RECORDING_MS) {
        void finish();
      }
    }, 100);

    // Finger already lifted while we were preparing the recorder.
    if (!isPressedRef.current) {
      await finish();
    }
  }, [finish, recorder, status]);

  const stop = useCallback(async () => {
    isPressedRef.current = false;
    await finish();
  }, [finish]);

  return { status, elapsedMs, message, start, stop };
}
