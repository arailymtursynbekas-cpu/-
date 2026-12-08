import React, { useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import { SorobanAbacus } from './SorobanAbacus';

export const AbacusSandboxView: React.FC = () => {
  const [value, setValue] = useState<number>(0);
  const [columns, setColumns] = useState<number>(6);
  const [targetValue, setTargetValue] = useState<number | null>(null);

  const handleChallenge = () => {
    const max = Math.pow(10, Math.min(columns, 4)) - 1;
    const next = Math.floor(Math.random() * max) + 1;
    setTargetValue(next);
    setValue(0);
  };

  const isTargetMatched = targetValue !== null && value === targetValue;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
            Интерактивный абакус (соробан)
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Нажимайте на верхнюю косточку (5) и нижние косточки (1), чтобы отрабатывать формулы
            вместе с преподавателем или проверять сложение наглядно.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs text-stone-500">Спиц:</span>
          {[4, 5, 6, 7].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColumns(c);
                setValue(value % Math.pow(10, c));
              }}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-semibold cursor-pointer transition-colors ${
                columns === c
                  ? 'bg-amber-500 text-stone-900'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-10 flex flex-col items-center">
        {/* Live Numeric Readout */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-6">
          <div className="text-center">
            <div className="text-xs font-medium text-stone-500">Число на абакусе</div>
            <div className="font-display text-5xl sm:text-6xl font-bold text-stone-900 tabular-nums">
              {value}
            </div>
          </div>

          {targetValue !== null && (
            <div className="text-center border-l border-stone-200 pl-6">
              <div className="text-xs font-medium text-stone-500">Задание: наберите</div>
              <div
                className={`font-display text-5xl sm:text-6xl font-bold tabular-nums ${
                  isTargetMatched ? 'text-emerald-700' : 'text-amber-600'
                }`}
              >
                {targetValue}
              </div>
              {isTargetMatched && (
                <div className="mt-1 text-xs font-semibold text-emerald-700">
                  Верно набрано!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Soroban */}
        <div className="overflow-x-auto max-w-full py-2">
          <SorobanAbacus
            value={value}
            columns={columns}
            interactive={true}
            onChange={setValue}
          />
        </div>

        {/* Action Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setValue(0)}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-5 py-2.5 text-sm font-medium text-stone-800 cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Сбросить абакус</span>
          </button>

          <button
            type="button"
            onClick={handleChallenge}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-5 py-2.5 text-sm font-bold text-stone-900 cursor-pointer min-h-[44px]"
          >
            <Shuffle className="w-4 h-4" />
            <span>Случайное задание</span>
          </button>
        </div>
      </div>
    </section>
  );
};
