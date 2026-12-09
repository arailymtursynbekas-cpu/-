import React from 'react';
import { ArrowRight, FileSpreadsheet, Trophy } from 'lucide-react';
import { POINTS_PER_TROPHY, Student, TrainingMode } from '../types/trainer';
import { TRAINING_MODES } from '../utils/mathEngine';

interface ModeGridProps {
  onSelectMode: (mode: TrainingMode) => void;
  activeStudent: Student | undefined;
  studentSessionCount: number;
  studentAccuracy: number | null;
  onOpenStats: () => void;
  onOpenWorksheet: () => void;
}

export const ModeGrid: React.FC<ModeGridProps> = ({
  onSelectMode,
  activeStudent,
  studentSessionCount,
  studentAccuracy,
  onOpenStats,
  onOpenWorksheet,
}) => {
  const points = activeStudent?.points ?? 0;
  const trophies = activeStudent?.trophies ?? 0;
  const progressPoints = points % POINTS_PER_TROPHY;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Intro & Active Student Strip */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900 text-balance">
            Выберите режим тренировки на абакусе
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-stone-600 max-w-2xl">
            Верный ответ: +1 балл, ошибка: −2 балла · 100 баллов = 1 кубок.
          </p>
        </div>

        {activeStudent && (
          <div className="flex flex-col sm:items-end text-sm shrink-0">
            <div className="flex items-center gap-3">
              <span className="font-medium text-stone-900">{activeStudent.name}</span>
              <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-800 tabular-nums">
                <Trophy className="w-3.5 h-3.5 text-amber-600" />
                {trophies} {trophies === 1 ? 'кубок' : trophies >= 2 && trophies <= 4 ? 'кубка' : 'кубков'}
              </span>
            </div>
            <div className="mt-1 w-full sm:w-56">
              <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums mb-1">
                <span>Баллы: {points}</span>
                <span>{progressPoints} / {POINTS_PER_TROPHY} до кубка</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all duration-300"
                  style={{ width: `${progressPoints}%` }}
                />
              </div>
            </div>
            <div className="mt-1.5 flex items-center gap-2 text-xs text-stone-500 tabular-nums">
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

      {/* Written Worksheets Callout */}
      <div className="mt-8 rounded-xl border border-stone-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h3 className="font-display text-base font-bold text-stone-900">
              Письменный формат заданий · Бланк
            </h3>
            <p className="mt-0.5 text-xs sm:text-sm text-stone-600">
              Сформируйте бланк с пронумерованными примерами в столбик, решайте задания прямо на
              сайте или скачайте PDF с заданиями и ответами для преподавателя.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenWorksheet}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-5 py-2.5 font-display text-sm font-bold text-stone-900 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>Бланк</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
