import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getAlgorithm } from '@/registry';
import { useAlgorithmPlayer } from '@/hooks/useAlgorithmPlayer';
import { useAlgorithmRunner } from '@/hooks/useAlgorithmRunner';
import { VisualizationRouter } from '@/components/visualization/VisualizationRouter';
import { PlaybackControls } from '@/components/controls/PlaybackControls';
import { MonacoInputEditor } from '@/components/editor/MonacoInputEditor';
import { PseudocodePanel } from '@/components/panels/PseudocodePanel';
import { ComplexityInfo } from '@/components/panels/ComplexityInfo';
import { StepInfo } from '@/components/panels/StepInfo';
import { ImprovementsPanel } from '@/components/panels/ImprovementsPanel';

export function AlgorithmPage() {
  const { algorithmId } = useParams<{ algorithmId: string }>();
  const definition = algorithmId ? getAlgorithm(algorithmId) : undefined;

  const runner = useAlgorithmRunner(definition);
  const player = useAlgorithmPlayer(runner.steps);

  // Auto-run with default input on mount
  useEffect(() => {
    if (definition) {
      runner.run(definition.defaultInput);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [definition?.id]);

  if (!definition) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-lg text-slate-400">
          알고리즘을 찾을 수 없습니다.
        </p>
        <Link
          to="/"
          className="mt-4 text-sm text-blue-400 hover:text-blue-300"
        >
          홈으로 돌아가기
        </Link>
      </div>
    );
  }

  const currentStep = runner.steps[player.currentStep] ?? null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-4">
      {/* Top: Algorithm name + description */}
      <section>
        <h1 className="text-xl font-bold text-slate-100 md:text-2xl">
          {definition.name}
          <span className="ml-2 text-base font-normal text-slate-500">
            {definition.nameEn}
          </span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">{definition.description}</p>
      </section>

      {/* Middle: Visualization + Panels */}
      <div className="grid gap-4 lg:grid-cols-3">
        {/* Visualization area - takes 2 cols on lg */}
        <div className="flex flex-col gap-4 lg:col-span-2">
          <div className="min-h-[320px] rounded-xl border border-slate-800 bg-slate-900 p-4">
            <VisualizationRouter
              step={currentStep}
              definition={definition}
            />
          </div>

          {/* Playback controls */}
          <PlaybackControls
            currentStep={player.currentStep}
            totalSteps={runner.steps.length}
            isPlaying={player.isPlaying}
            speed={player.speed}
            onPlay={player.play}
            onPause={player.pause}
            onReset={player.reset}
            onStepForward={player.stepForward}
            onStepBackward={player.stepBackward}
            onSeek={player.seek}
            onSpeedChange={player.setSpeed}
          />
        </div>

        {/* Right panels */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <PseudocodePanel
              pseudocode={definition.pseudocode}
              activeLine={currentStep?.pseudocodeLine ?? -1}
            />
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
            <ComplexityInfo complexity={definition.complexity} />
          </div>
          {definition.improvements && definition.improvements.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
              <ImprovementsPanel improvements={definition.improvements} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Editor + Step Info */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <h3 className="mb-2 text-sm font-semibold text-slate-300">
            입력 데이터
          </h3>
          <MonacoInputEditor
            language={definition.inputFormat.language}
            defaultValue={definition.defaultInput}
            placeholder={definition.inputFormat.placeholder}
            onRun={(input) => {
              runner.run(input);
              player.reset();
            }}
            error={runner.error}
          />
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-4">
          <StepInfo steps={runner.steps} currentStepIndex={player.currentStep} />
        </div>
      </div>
    </div>
  );
}
