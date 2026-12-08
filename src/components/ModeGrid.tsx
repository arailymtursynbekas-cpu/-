import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Student, TrainingMode } from '../types/trainer';
import { TRAINING_MODES } from '../utils/mathEngine';

interface ModeGridProps {
  onSelectMode: (mode: TrainingMode) => void;
  activeStudent: Student | undefined;
  studentSessionCount: number;
  studentAccuracy: number | null;
  onOpenStats: () => void;
}

export const ModeGrid: React.FC<ModeGridProps> = ({
  onSelectMode,
  activeStudent,
  studentSessionCount,
  studentAccuracy,
  onOpenStats,
}) => {
  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Intro & Active Student Strip */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 text-balance">
            Выберите режим тренировки на абакусе
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-stone-600 max-w-2xl">
            Отрабатывайте скорость устного и абакусного счёта с гибкой настройкой разрядности,
            интервала показа и флеш-карт соробана.
          </p>
        </div>

        {activeStudent && (
          <div className="flex flex-col sm:items-end text-sm shrink-0">
            <div className="font-medium text-stone-900">
              {activeStudent.name}
            </div>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-500 tabular-nums">
              <span>Занятий: {studentSessionCount}</span>
              <span aria-hidden="true">·</span>
              <span>
                Точность: {studentAccuracy !== null ? `${studentAccuracy}%` : 'нет данных'}
              </span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={onOpenStats}
                className="font-medium text-amber-700 hover:text-amber-800 underline underline-offset-4 cursor-pointer"
              >
                Отчёт
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 3x3 Training Mode Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {TRAINING_MODES.filter((m) => m.category === 'base').map((mode) => (
          <button
            key={mode.id}
            type="button"
            onClick={() => onSelectMode(mode.id)}
            className="group relative flex flex-col justify-between text-left rounded-xl border border-stone-200 bg-white p-5 transition-all duration-150 hover:border-amber-400 hover:shadow-md focus-visible:outline-2 focus-visible:outline-amber-600 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F7B940] px-4 py-3 text-stone-900 transition-colors duration-150 group-hover:bg-[#F3AA22]">
                <span className="font-display text-sm sm:text-[15px] font-bold tracking-wide truncate">
                  {mode.title}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 text-stone-800 transition-transform duration-150 group-hover:translate-x-0.5" />
              </div>
              <p className="mt-3 text-sm text-stone-700 leading-relaxed">
                {mode.description}
              </p>
            </div>
            <div className="mt-3 pt-2.5 border-t border-stone-100 text-xs text-stone-500">
              {mode.formulaHint}
            </div>
          </button>
        ))}
      </div>

      {/* Special Section: Mirror Numbers & Tens */}
      <div className="mt-10 pt-8 border-t border-stone-200">
        <div className="mb-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
            Зеркальные числа и десятки
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Отработка синхронного счёта двумя руками (11, 22, 33…) и круглых десятков (10, 20, 50…)
            без формул, по формуле 5 и на все формулы.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Mirror Numbers Column */}
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="mb-4 pb-3 border-b border-stone-100 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-stone-900">
                Зеркальные цифры
              </h3>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                11 + 22 + 11 − 33 + 55
              </span>
            </div>
            <div className="space-y-2.5">
              {TRAINING_MODES.filter((m) => m.category === 'mirror').map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className="group w-full flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50/60 hover:bg-[#F7B940] hover:border-amber-500 px-4 py-3 text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-stone-900">
                      {mode.shortTitle}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-600 group-hover:text-stone-800 truncate font-mono tabular-nums">
                      Пример: {mode.examplePreview}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-stone-700 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>

          {/* Tens Column */}
          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="mb-4 pb-3 border-b border-stone-100 flex items-baseline justify-between gap-2">
              <h3 className="font-display text-base font-bold text-stone-900">
                Круглые десятки
              </h3>
              <span className="font-mono text-xs text-stone-500 tabular-nums">
                10 + 50 + 30 − 60
              </span>
            </div>
            <div className="space-y-2.5">
              {TRAINING_MODES.filter((m) => m.category === 'tens').map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onSelectMode(mode.id)}
                  className="group w-full flex items-center justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50/60 hover:bg-[#F7B940] hover:border-amber-500 px-4 py-3 text-left transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-display text-sm font-bold text-stone-900">
                      {mode.shortTitle}
                    </div>
                    <div className="mt-0.5 text-xs text-stone-600 group-hover:text-stone-800 truncate font-mono tabular-nums">
                      Пример: {mode.examplePreview}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 shrink-0 text-stone-700 transition-transform duration-150 group-hover:translate-x-0.5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
