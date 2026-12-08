import React from 'react';
import { Volume2, VolumeX, Mic, MicOff, ArrowLeft, Play } from 'lucide-react';
import { DigitCount, DisplayMode, TrainingConfig, TrainingMode } from '../types/trainer';
import { DIGIT_OPTIONS, ROW_OPTIONS, SPEED_OPTIONS, getModeMeta } from '../utils/mathEngine';

interface SettingsViewProps {
  config: TrainingConfig;
  onChange: (next: TrainingConfig) => void;
  onBack: () => void;
  onStart: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  config,
  onChange,
  onBack,
  onStart,
}) => {
  const modeMeta = getModeMeta(config.mode);

  const update = <K extends keyof TrainingConfig>(key: K, value: TrainingConfig[K]) => {
    onChange({ ...config, [key]: value });
  };

  const displayOptions: { id: DisplayMode; label: string; desc: string }[] = [
    { id: 'digits', label: 'Цифры', desc: 'Классический показ чисел' },
    { id: 'abacus', label: 'Абакус (флеш-карты)', desc: 'Образ косточек соробана' },
    { id: 'mixed', label: 'Смешанный', desc: 'Чередование цифр и косточек' },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200 pb-5">
        <div>
          <div className="text-xs font-medium text-amber-700">
            Настройка параметров занятия
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-stone-900">
            {modeMeta.shortTitle}
          </h1>
        </div>
        <p className="text-sm text-stone-600 max-w-md">{modeMeta.formulaHint}</p>
      </div>

      <div className="space-y-7 rounded-2xl border border-stone-200 bg-white p-5 sm:p-8 shadow-xs">
        {/* Formula Rule Switcher for Mirror and Tens modes */}
        {(modeMeta.category === 'mirror' || modeMeta.category === 'tens') && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-start">
              <div className="pt-1">
                <div className="font-display text-base font-semibold text-amber-600">
                  Правило счёта
                </div>
                <div className="text-xs text-stone-500 mt-0.5">Сложность формул</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(
                  [
                    {
                      suffix: 'simple',
                      label: 'Без формулы',
                      desc: 'Только прямой счёт',
                    },
                    {
                      suffix: 'formula5',
                      label: 'Формула 5',
                      desc: 'С опорой на верхнюю 5',
                    },
                    {
                      suffix: 'all',
                      label: 'На все формулы',
                      desc: 'Переходы через 5 и 10',
                    },
                  ] as const
                ).map((rule) => {
                  const targetMode = `${modeMeta.category}_${rule.suffix}` as TrainingMode;
                  const active = config.mode === targetMode;
                  return (
                    <button
                      key={rule.suffix}
                      type="button"
                      onClick={() => update('mode', targetMode)}
                      className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-h-[44px] ${
                        active
                          ? 'border-amber-500 bg-amber-50/70 text-stone-900 ring-1 ring-amber-500'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      <span className="text-sm font-semibold whitespace-nowrap">{rule.label}</span>
                      <span className="text-xs text-stone-500 mt-0.5">{rule.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-stone-100" />
          </>
        )}

        {/* Display Mode */}
        {modeMeta.supportsSequence && (
          <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-start">
            <div className="pt-1">
              <div className="font-display text-base font-semibold text-amber-600">
                Отображение
              </div>
              <div className="text-xs text-stone-500 mt-0.5">Формат стимула</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {displayOptions.map((opt) => {
                const active = config.displayMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => update('displayMode', opt.id)}
                    className={`flex flex-col items-start rounded-lg border px-3.5 py-2.5 text-left transition-colors cursor-pointer min-h-[44px] ${
                      active
                        ? 'border-amber-500 bg-amber-50/70 text-stone-900 ring-1 ring-amber-500'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                  >
                    <span className="text-sm font-semibold whitespace-nowrap">{opt.label}</span>
                    <span className="text-xs text-stone-500 mt-0.5">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="border-t border-stone-100" />

        {/* Digits (Разрядность) */}
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-start">
          <div className="pt-1">
            <div className="font-display text-base font-semibold text-amber-600">
              Разрядность
            </div>
            <div className="text-xs text-stone-500 mt-0.5">
              {modeMeta.category === 'mirror' && (
                <>
                  {config.digits <= 2 && 'Двузначные (11–99)'}
                  {config.digits === 3 && 'Трёхзначные (111–999)'}
                  {config.digits === 4 && 'Четырёхзначные (1111–9999)'}
                </>
              )}
              {modeMeta.category === 'tens' && (
                <>
                  {config.digits <= 2 && 'Десятки (10–90)'}
                  {config.digits === 3 && 'Сотни (100–900)'}
                  {config.digits === 4 && 'Тысячи (1000–9000)'}
                </>
              )}
              {modeMeta.category === 'base' && (
                <>
                  {config.digits === 1 && 'Однозначные (1–9)'}
                  {config.digits === 2 && 'Двузначные (10–99)'}
                  {config.digits === 3 && 'Трёхзначные (100–999)'}
                  {config.digits === 4 && 'Четырёхзначные (1000–9999)'}
                </>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {DIGIT_OPTIONS.filter((d) =>
              modeMeta.minDigits ? d >= modeMeta.minDigits : true
            ).map((d: DigitCount) => {
              const active = config.digits === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => update('digits', d)}
                  aria-pressed={active}
                  className={`flex flex-col items-center justify-center w-14 h-14 rounded-lg border font-mono text-base font-semibold tabular-nums transition-all cursor-pointer ${
                    active
                      ? 'border-amber-500 bg-amber-50 text-stone-900 ring-2 ring-amber-400/50'
                      : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  <span>{d}</span>
                  <span
                    className={`mt-1 w-2.5 h-2.5 rounded-full border ${
                      active ? 'border-amber-600 bg-amber-500' : 'border-stone-400 bg-white'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Speed & Rows for Sequence modes */}
        {modeMeta.supportsSequence && (
          <>
            <div className="border-t border-stone-100" />

            {/* Speed (Скорость) */}
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-start">
              <div className="pt-1">
                <div className="font-display text-base font-semibold text-amber-600">
                  Скорость
                </div>
                <div className="text-xs text-stone-500 mt-0.5 tabular-nums">
                  Интервал: {config.speed.toFixed(1)} сек
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {SPEED_OPTIONS.map((sp) => {
                  const active = config.speed === sp;
                  return (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => update('speed', sp)}
                      aria-pressed={active}
                      className={`flex flex-col items-center justify-center w-12 h-14 rounded-lg border font-mono text-sm font-medium tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-50 text-stone-900 ring-2 ring-amber-400/50 font-semibold'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      <span>{sp.toFixed(1)}</span>
                      <span
                        className={`mt-1 w-2.5 h-2.5 rounded-full border ${
                          active ? 'border-amber-600 bg-amber-500' : 'border-stone-400 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-stone-100" />

            {/* Rows (Ряды) */}
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-start">
              <div className="pt-1">
                <div className="font-display text-base font-semibold text-amber-600">
                  Ряды
                </div>
                <div className="text-xs text-stone-500 mt-0.5 tabular-nums">
                  Слагаемых в примере: {config.rows}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ROW_OPTIONS.map((row) => {
                  const active = config.rows === row;
                  return (
                    <button
                      key={row}
                      type="button"
                      onClick={() => update('rows', row)}
                      aria-pressed={active}
                      className={`flex flex-col items-center justify-center w-12 h-14 rounded-lg border font-mono text-sm font-medium tabular-nums transition-all cursor-pointer ${
                        active
                          ? 'border-amber-500 bg-amber-50 text-stone-900 ring-2 ring-amber-400/50 font-semibold'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      <span>{row}</span>
                      <span
                        className={`mt-1 w-2.5 h-2.5 rounded-full border ${
                          active ? 'border-amber-600 bg-amber-500' : 'border-stone-400 bg-white'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        <div className="border-t border-stone-100" />

        {/* Audio & Voice Controls */}
        <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-3 sm:gap-6 items-center">
          <div>
            <div className="font-display text-base font-semibold text-amber-600">
              Звук и диктовка
            </div>
            <div className="text-xs text-stone-500 mt-0.5">Аудиосопровождение</div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => update('soundEnabled', !config.soundEnabled)}
              className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer min-h-[44px] ${
                config.soundEnabled
                  ? 'border-amber-500 bg-amber-50 text-stone-900'
                  : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
              }`}
            >
              {config.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-stone-400" />
              )}
              <span className="whitespace-nowrap">
                Щелчок косточек: {config.soundEnabled ? 'Вкл' : 'Выкл'}
              </span>
            </button>

            {modeMeta.supportsSequence && (
              <button
                type="button"
                onClick={() => update('voiceEnabled', !config.voiceEnabled)}
                className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer min-h-[44px] ${
                  config.voiceEnabled
                    ? 'border-amber-500 bg-amber-50 text-stone-900'
                    : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                }`}
              >
                {config.voiceEnabled ? (
                  <Mic className="w-4 h-4 text-amber-600" />
                ) : (
                  <MicOff className="w-4 h-4 text-stone-400" />
                )}
                <span className="whitespace-nowrap">
                  Озвучка чисел (RU): {config.voiceEnabled ? 'Вкл' : 'Выкл'}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Action Row matching reference layout */}
      <div className="mt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer min-h-[44px] px-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>К выбору уровня</span>
        </button>

        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-10 py-3.5 font-display text-base font-bold tracking-wide text-stone-900 shadow-xs transition-colors cursor-pointer min-h-[48px] w-full sm:w-auto"
        >
          <Play className="w-4 h-4 fill-stone-900" />
          <span>НАЧАТЬ</span>
        </button>

        <div className="hidden sm:block w-36 text-right text-xs text-stone-500 tabular-nums">
          {modeMeta.supportsSequence
            ? `${config.digits} разр. · ${config.speed.toFixed(1)} с · ${config.rows} ряд.`
            : `${config.digits} разр.`}
        </div>
      </div>
    </section>
  );
};
