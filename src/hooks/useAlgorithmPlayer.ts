import { useState, useRef, useCallback, useEffect } from 'react';
import type { AlgorithmStep } from '@/types/algorithm';

export interface UseAlgorithmPlayerReturn {
  currentStep: number;
  isPlaying: boolean;
  speed: number;
  play: () => void;
  pause: () => void;
  stepForward: () => void;
  stepBackward: () => void;
  seek: (index: number) => void;
  reset: () => void;
  setSpeed: (ms: number) => void;
}

/** Speed presets: label -> milliseconds per step */
export const SPEED_PRESETS = [
  { label: '0.5x', ms: 2000 },
  { label: '1x', ms: 1000 },
  { label: '2x', ms: 500 },
  { label: '4x', ms: 250 },
  { label: '8x', ms: 100 },
] as const;

export function useAlgorithmPlayer(
  steps: AlgorithmStep[],
): UseAlgorithmPlayerReturn {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState(1000);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepsRef = useRef(steps);
  stepsRef.current = steps;

  const totalSteps = steps.length;

  const clearTimer = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const play = useCallback(() => {
    if (stepsRef.current.length === 0) return;
    setIsPlaying(true);
  }, []);

  const pause = useCallback(() => {
    setIsPlaying(false);
    clearTimer();
  }, [clearTimer]);

  const stepForward = useCallback(() => {
    setCurrentStep((prev) => {
      const next = prev + 1;
      if (next >= stepsRef.current.length) return prev;
      return next;
    });
  }, []);

  const stepBackward = useCallback(() => {
    setCurrentStep((prev) => {
      if (prev <= 0) return prev;
      return prev - 1;
    });
  }, []);

  const seek = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(index, stepsRef.current.length - 1));
    setCurrentStep(clamped);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    clearTimer();
    setCurrentStep(0);
  }, [clearTimer]);

  const setSpeed = useCallback(
    (ms: number) => {
      setSpeedState(ms);
      // Timer will be re-created by the effect below
    },
    [],
  );

  // Main playback interval effect
  useEffect(() => {
    clearTimer();

    if (!isPlaying || totalSteps === 0) return;

    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        const next = prev + 1;
        if (next >= stepsRef.current.length) {
          // Reached end: auto-pause
          setIsPlaying(false);
          return prev;
        }
        return next;
      });
    }, speed);

    return clearTimer;
  }, [isPlaying, speed, totalSteps, clearTimer]);

  // When steps array changes (new run), reset position
  useEffect(() => {
    setCurrentStep(0);
    setIsPlaying(false);
    clearTimer();
  }, [totalSteps, clearTimer]);

  return {
    currentStep,
    isPlaying,
    speed,
    play,
    pause,
    stepForward,
    stepBackward,
    seek,
    reset,
    setSpeed,
  };
}
