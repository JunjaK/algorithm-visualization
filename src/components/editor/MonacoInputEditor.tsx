import { useState, useCallback } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';

interface MonacoInputEditorProps {
  language?: string;
  defaultValue: string;
  placeholder?: string;
  onRun: (input: string) => void;
  error: string | null;
}

export function MonacoInputEditor({
  language = 'json',
  defaultValue,
  placeholder: _placeholder,
  onRun,
  error,
}: MonacoInputEditorProps) {
  const [value, setValue] = useState(defaultValue);
  const [isLoading, setIsLoading] = useState(true);

  const handleEditorMount: OnMount = useCallback(() => {
    setIsLoading(false);
  }, []);

  const handleChange = useCallback((newValue: string | undefined) => {
    setValue(newValue ?? '');
  }, []);

  const handleRun = useCallback(() => {
    onRun(value);
  }, [onRun, value]);

  const handleReset = useCallback(() => {
    setValue(defaultValue);
    onRun(defaultValue);
  }, [defaultValue, onRun]);

  return (
    <div className="flex flex-col gap-3">
      {/* Editor wrapper */}
      <div className="relative overflow-hidden rounded-lg border border-slate-700">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <svg
                className="h-4 w-4 animate-spin"
                viewBox="0 0 24 24"
                fill="none"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              에디터 로딩 중...
            </div>
          </div>
        )}
        <Editor
          height="10rem"
          language={language}
          value={value}
          theme="vs-dark"
          onChange={handleChange}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 13,
            lineNumbers: 'on',
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            padding: { top: 8, bottom: 8 },
            overviewRulerLanes: 0,
            hideCursorInOverviewRuler: true,
            scrollbar: {
              vertical: 'auto',
              horizontal: 'hidden',
              verticalScrollbarSize: 8,
            },
          }}
        />
      </div>

      {/* Validation error */}
      {error && (
        <p className="text-sm text-red-400">
          {error}
        </p>
      )}

      {/* Buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleRun}
          className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-500"
        >
          실행
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-slate-700 px-4 py-1.5 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-800"
        >
          초기화
        </button>
      </div>
    </div>
  );
}
