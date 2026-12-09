import React, { useState } from 'react';
import { Calendar, CheckCircle2, FileSpreadsheet, Monitor, X } from 'lucide-react';
import {
  AssignmentFormat,
  DigitCount,
  DisplayMode,
  Student,
  TrainingMode,
} from '../types/trainer';
import {
  DIGIT_OPTIONS,
  ROW_OPTIONS,
  SPEED_OPTIONS,
  TRAINING_MODES,
  getModeMeta,
} from '../utils/mathEngine';

const DISPLAY_MODE_OPTIONS: { id: DisplayMode; label: string }[] = [
  { id: 'digits', label: 'Цифры' },
  { id: 'abacus', label: 'Абакус (флеш-карты)' },
  { id: 'mixed', label: 'Смешанный' },
];

interface AssignHomeworkFormProps {
  students: Student[];
  initialStudentId?: string;
  onAssign: (payload: {
    studentId: string;
    title: string;
    mode: TrainingMode;
    digits: DigitCount;
    rows: number;
    speed: number;
    displayMode: DisplayMode;
    exampleCount: number;
    format: AssignmentFormat;
    dueDate: string;
  }) => void;
  onClose?: () => void;
}

const EXAMPLE_COUNT_PRESETS = [5, 10, 15, 20, 30, 50];

function defaultDueDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 3);
  return d.toISOString().slice(0, 10);
}

export const AssignHomeworkForm: React.FC<AssignHomeworkFormProps> = ({
  students,
  initialStudentId,
  onAssign,
  onClose,
}) => {
  const [studentId, setStudentId] = useState<string>(
    initialStudentId || students[0]?.id || ''
  );
  const [mode, setMode] = useState<TrainingMode>('simple');
  const [digits, setDigits] = useState<DigitCount>(1);
  const [rows, setRows] = useState<number>(4);
  const [speed, setSpeed] = useState<number>(1.0);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('digits');
  const [exampleCount, setExampleCount] = useState<number>(10);
  const [format, setFormat] = useState<AssignmentFormat>('trainer');
  const [dueDate, setDueDate] = useState<string>(() => defaultDueDate());
  const [customTitle, setCustomTitle] = useState<string>('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const modeMeta = getModeMeta(mode);

  const handleModeChange = (nextMode: TrainingMode) => {
    setMode(nextMode);
    const meta = getModeMeta(nextMode);
    if (meta.minDigits && digits < meta.minDigits) {
      setDigits(meta.minDigits);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId) return;
    const autoTitle = customTitle.trim() || `Задание: ${modeMeta.shortTitle}`;
    onAssign({
      studentId,
      title: autoTitle,
      mode,
      digits,
      rows,
      speed,
      displayMode,
      exampleCount,
      format,
      dueDate,
    });
    const stuName = students.find((s) => s.id === studentId)?.name ?? 'ученику';
    if (onClose) {
      onClose();
    } else {
      setCustomTitle('');
      setSavedMsg(`Задание «${autoTitle}» назначено ученику ${stuName} и уже доступно в его кабинете.`);
    }
  };

  if (students.length === 0) {
    return (
      <div className="rounded-xl border border-stone-200 bg-white p-6 text-center text-sm text-stone-600">
        Сначала добавьте хотя бы одного ученика в разделе «Мои ученики», чтобы назначить ему
        задание.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {savedMsg && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs sm:text-sm text-emerald-900">
          <span>{savedMsg}</span>
          <button
            type="button"
            onClick={() => setSavedMsg(null)}
            className="text-xs underline cursor-pointer shrink-0"
          >
            Скрыть
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            Ученик
          </label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            required
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.login})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            Срок выполнения
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
            />
          </div>
        </div>
      </div>

      {/* Format Picker */}
      <div>
        <div className="text-xs font-semibold text-stone-700 mb-2">Формат задания</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setFormat('trainer')}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
              format === 'trainer'
                ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500'
                : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
          >
            <Monitor className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-stone-900">Тренажёр (на скорость)</div>
              <div className="text-xs text-stone-500">Показ чисел или абакуса с заданным темпом</div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setFormat('worksheet')}
            className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
              format === 'worksheet'
                ? 'border-amber-500 bg-amber-50/70 ring-1 ring-amber-500'
                : 'border-stone-200 bg-white hover:bg-stone-50'
            }`}
          >
            <FileSpreadsheet className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="text-sm font-bold text-stone-900">Письменный формат (Бланк)</div>
              <div className="text-xs text-stone-500">Таблица примеров в столбик с вводом ответов</div>
            </div>
          </button>
        </div>
      </div>

      {/* Level & Title */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            Уровень сложности
          </label>
          <select
            value={mode}
            onChange={(e) => handleModeChange(e.target.value as TrainingMode)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
          >
            {TRAINING_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortTitle}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1.5">
            Название / комментарий (необязательно)
          </label>
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={`Задание: ${modeMeta.shortTitle}`}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
          />
        </div>
      </div>

      {/* Digits & Example Count */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <div className="text-xs font-semibold text-stone-700 mb-2">Разрядность чисел</div>
          <div className="flex flex-wrap gap-2">
            {DIGIT_OPTIONS.filter((d) =>
              modeMeta.minDigits ? d >= modeMeta.minDigits : true
            ).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDigits(d)}
                className={`w-11 h-10 rounded-lg border font-mono text-sm font-bold tabular-nums cursor-pointer ${
                  digits === d
                    ? 'border-amber-500 bg-amber-50 text-stone-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="text-xs font-semibold text-stone-700 mb-2">
            Количество примеров ({exampleCount})
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {EXAMPLE_COUNT_PRESETS.map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setExampleCount(cnt)}
                className={`px-2.5 h-10 rounded-lg border font-mono text-xs font-bold tabular-nums cursor-pointer ${
                  exampleCount === cnt
                    ? 'border-amber-500 bg-amber-50 text-stone-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {cnt}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={120}
              value={exampleCount}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v) && v >= 1 && v <= 120) setExampleCount(v);
              }}
              aria-label="Своё количество примеров"
              className="w-16 h-10 rounded-lg border border-stone-300 px-2 text-center font-mono text-xs font-bold tabular-nums outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>

      {/* Rows & Speed (when applicable) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {modeMeta.supportsSequence && (
          <div>
            <div className="text-xs font-semibold text-stone-700 mb-2">
              Количество рядов ({rows})
            </div>
            <select
              value={rows}
              onChange={(e) => setRows(Number(e.target.value))}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
            >
              {ROW_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r} рядов
                </option>
              ))}
            </select>
          </div>
        )}

        {format === 'trainer' && modeMeta.supportsSequence && (
          <div>
            <div className="text-xs font-semibold text-stone-700 mb-2">
              Скорость показа чисел ({speed.toFixed(1)} сек)
            </div>
            <select
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
            >
              {SPEED_OPTIONS.map((sp) => (
                <option key={sp} value={sp}>
                  {sp.toFixed(1)} сек
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {format === 'trainer' && (
        <div>
          <div className="text-xs font-semibold text-stone-700 mb-2">Режим отображения</div>
          <div className="flex flex-wrap gap-2">
            {DISPLAY_MODE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDisplayMode(opt.id)}
                className={`px-3.5 py-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                  displayMode === opt.id
                    ? 'border-amber-500 bg-amber-50 text-stone-900 ring-1 ring-amber-500'
                    : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t border-stone-100">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2.5 text-sm font-medium text-stone-700 cursor-pointer min-h-[44px]"
          >
            Отмена
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-6 py-2.5 font-display text-sm font-bold text-stone-900 shadow-xs cursor-pointer min-h-[44px]"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Назначить задание ученику</span>
        </button>
      </div>
    </form>
  );
};

interface AssignHomeworkModalProps {
  students: Student[];
  initialStudentId?: string;
  onAssign: AssignHomeworkFormProps['onAssign'];
  onClose: () => void;
}

export const AssignHomeworkModal: React.FC<AssignHomeworkModalProps> = ({
  students,
  initialStudentId,
  onAssign,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Назначение задания"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-stone-200 bg-white p-5 sm:p-7 shadow-xl my-auto max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3.5 mb-5">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-stone-900">
              Назначить задание ученику
            </h2>
            <p className="text-xs text-stone-500">
              Задание сразу появится в разделе «Домашние задания» у выбранного ученика.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <AssignHomeworkForm
          students={students}
          initialStudentId={initialStudentId}
          onAssign={onAssign}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
