import React, { useMemo, useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import {
  InteractiveSoroban13,
  SOROBAN_RODS,
  UNIT_ROD_INDEX,
  createEmptyRods,
  rodsToDisplayString,
  rodsToNumber,
} from './InteractiveSoroban13';
import { playResultSound, playTickSound } from '../utils/sound';

export const AbacusSandboxView: React.FC = () => {
  const [rods, setRods] = useState<number[]>(() => createEmptyRods());
  const [targetValue, setTargetValue] = useState<number | null>(null);
  const [challengeDigits, setChallengeDigits] = useState<1 | 2 | 3 | 4>(2);

  const displayString = useMemo(() => rodsToDisplayString(rods), [rods]);
  const numericValue = useMemo(() => rodsToNumber(rods), [rods]);

  // Verify exact match starting strictly from the central unit rod (decimal rods must be 0)
  const hasDecimalBeads = rods.slice(UNIT_ROD_INDEX + 1).some((d) => d !== 0);
  const isTargetMatched =
    targetValue !== null && !hasDecimalBeads && numericValue === targetValue;

  const handleReset = () => {
    setRods(createEmptyRods());
    playTickSound(true);
  };

  const handleChallenge = (digitsCount: 1 | 2 | 3 | 4 = challengeDigits) => {
    const min = digitsCount === 1 ? 1 : Math.pow(10, digitsCount - 1);
    const max = Math.pow(10, digitsCount) - 1;
    const next = Math.floor(Math.random() * (max - min + 1)) + min;
    setChallengeDigits(digitsCount);
    setTargetValue(next);
    setRods(createEmptyRods());
  };

  const handleRodsChange = (nextRods: number[]) => {
    setRods(nextRods);
    if (
      targetValue !== null &&
      nextRods.slice(UNIT_ROD_INDEX + 1).every((d) => d === 0) &&
      rodsToNumber(nextRods) === targetValue
    ) {
      playResultSound(true);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
            Интерактивный абакус ({SOROBAN_RODS} разрядов)
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Нажимайте или перетаскивайте косточки вверх и вниз. Однозначные числа начинаются с
            центральной точки (единицы), слева от неё — десятки, сотни, тысячи.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-5 py-2.5 text-sm font-bold text-stone-900 cursor-pointer min-h-[44px] shrink-0"
        >
          <RotateCcw className="w-4 h-4 text-stone-700" />
          <span>Сброс</span>
        </button>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-9 flex flex-col items-center">
        {/* Live Numeric Readout */}
        <div className="mb-6 flex flex-wrap items-center justify-center gap-6">
          <div className="text-center">
            <div className="text-xs font-medium text-stone-500">Число на абакусе</div>
            <div className="font-display text-5xl sm:text-6xl font-bold text-stone-900 tabular-nums">
              {displayString}
            </div>
          </div>

          {targetValue !== null && (
            <div className="text-center border-l border-stone-200 pl-6">
              <div className="text-xs font-medium text-stone-500">Задание: наберите</div>
              <div
                className={`font-display text-5xl sm:text-6xl font-bold tabular-nums ${
                  isTargetMatched ? 'text-emerald-700' : 'text-orange-600'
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

        {/* 13-Rod Black-Frame Orange-Bead Soroban */}
        <div className="w-full overflow-x-auto py-2">
          <div className="w-fit mx-auto">
            <InteractiveSoroban13 rods={rods} onChange={handleRodsChange} showPlaceLabels />
          </div>
        </div>

        {/* Action Controls & Challenge Selector */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 hover:bg-stone-800 px-6 py-2.5 text-sm font-bold text-white cursor-pointer min-h-[44px]"
          >
            <RotateCcw className="w-4 h-4 text-orange-400" />
            <span>Сброс</span>
          </button>

          <button
            type="button"
            onClick={() => handleChallenge(challengeDigits)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-5 py-2.5 text-sm font-bold text-stone-900 cursor-pointer min-h-[44px]"
          >
            <Shuffle className="w-4 h-4" />
            <span>Случайное задание</span>
          </button>

          <div className="flex items-center gap-1.5 rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5">
            <span className="text-xs text-stone-500 mr-1">Разрядов:</span>
            {([1, 2, 3, 4] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => handleChallenge(d)}
                className={`w-7 h-7 rounded font-mono text-xs font-bold cursor-pointer transition-colors ${
                  challengeDigits === d && targetValue !== null
                    ? 'bg-orange-500 text-white'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
