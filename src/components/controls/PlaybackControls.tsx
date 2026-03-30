import { useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { SPEED_PRESETS } from '@/hooks/useAlgorithmPlayer';

interface PlaybackControlsProps {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speed: number;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepForward: () => void;
  onStepBackward: () => void;
  onSeek: (index: number) => void;
  onSpeedChange: (ms: number) => void;
}

export function PlaybackControls({
  currentStep,
  totalSteps,
  isPlaying,
  speed,
  onPlay,
  onPause,
  onReset,
  onStepForward,
  onStepBackward,
  onSeek,
  onSpeedChange,
}: PlaybackControlsProps) {
  const progressBarRef = useRef<HTMLDivElement>(null);

  const isAtStart = currentStep <= 0;
  const isAtEnd = totalSteps === 0 || currentStep >= totalSteps - 1;
  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!progressBarRef.current || totalSteps <= 1) return;
      const rect = progressBarRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const ratio = Math.max(0, Math.min(1, x / rect.width));
      const targetStep = Math.round(ratio * (totalSteps - 1));
      onSeek(targetStep);
    },
    [totalSteps, onSeek],
  );

  const goToEnd = useCallback(() => {
    if (totalSteps > 0) {
      onSeek(totalSteps - 1);
    }
  }, [totalSteps, onSeek]);

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
      {/* Progress bar */}
      <div
        ref={progressBarRef}
        className="group mb-4 h-2 cursor-pointer rounded-full bg-slate-700"
        onClick={handleProgressClick}
        role="slider"
        aria-label="진행률"
        aria-valuemin={0}
        aria-valuemax={totalSteps > 0 ? totalSteps - 1 : 0}
        aria-valuenow={currentStep}
        tabIndex={0}
      >
        <motion.div
          className="h-full rounded-full bg-blue-500"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Playback buttons */}
        <div className="flex items-center gap-1">
          {/* Reset (go to start) */}
          <ControlButton
            onClick={onReset}
            disabled={isAtStart && !isPlaying}
            label="처음으로"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </ControlButton>

          {/* Step backward */}
          <ControlButton
            onClick={onStepBackward}
            disabled={isAtStart}
            label="이전 단계"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" transform="translate(24,0) scale(-1,1)" />
            </svg>
          </ControlButton>

          {/* Play/Pause */}
          <ControlButton
            onClick={isPlaying ? onPause : onPlay}
            disabled={totalSteps === 0 || (isAtEnd && !isPlaying)}
            label={isPlaying ? '일시정지' : '재생'}
            primary
          >
            {isPlaying ? (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
              </svg>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </ControlButton>

          {/* Step forward */}
          <ControlButton
            onClick={onStepForward}
            disabled={isAtEnd}
            label="다음 단계"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </ControlButton>

          {/* Go to end */}
          <ControlButton
            onClick={goToEnd}
            disabled={isAtEnd}
            label="끝으로"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
            </svg>
          </ControlButton>
        </div>

        {/* Step counter */}
        <span className="text-sm tabular-nums text-slate-400">
          단계{' '}
          <span className="font-medium text-slate-200">
            {totalSteps === 0 ? 0 : currentStep + 1}
          </span>{' '}
          / {totalSteps}
        </span>

        {/* Speed selector */}
        <div className="flex items-center gap-1 rounded-lg bg-slate-800 p-0.5">
          {SPEED_PRESETS.map((preset) => (
            <button
              key={preset.ms}
              type="button"
              onClick={() => onSpeedChange(preset.ms)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                speed === preset.ms
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ── Internal button component ── */

interface ControlButtonProps {
  onClick: () => void;
  disabled: boolean;
  label: string;
  primary?: boolean;
  children: React.ReactNode;
}

function ControlButton({
  onClick,
  disabled,
  label,
  primary,
  children,
}: ControlButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      whileTap={{ scale: 0.9 }}
      className={`flex items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary
          ? 'h-10 w-10 bg-blue-600 text-white hover:bg-blue-500'
          : 'h-8 w-8 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
      }`}
    >
      {children}
    </motion.button>
  );
}
