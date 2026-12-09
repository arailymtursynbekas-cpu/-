import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Instagram,
  MessageCircle,
  Phone,
  Printer,
  RefreshCw,
} from 'lucide-react';
import { DigitCount, GeneratedProblem, POINTS_PER_TROPHY, TrainingMode } from '../types/trainer';
import {
  DIGIT_OPTIONS,
  ROW_OPTIONS,
  TRAINING_MODES,
  generateProblem,
  getModeMeta,
} from '../utils/mathEngine';
import { generateWorksheetPdf } from '../utils/worksheetPdf';
import { copyTextToClipboard } from '../utils/awardShare';
import {
  WorksheetResultPayload,
  buildWorksheetResultPayload,
  buildWorksheetShareUrl,
} from '../utils/worksheetShare';
import { playResultSound, playTrophyFanfare } from '../utils/sound';
import { BrandLogo } from './BrandLogo';

interface WorksheetViewProps {
  defaultStudentName: string;
  studentPoints: number;
  onWorksheetFinished: (result: WorksheetResultPayload) => void;
  onOpenWorksheetResult: (result: WorksheetResultPayload) => void;
}

const EXAMPLE_COUNT_PRESETS = [10, 20, 30, 40, 50, 60, 80, 100];

function generateTaskCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `BRK-${num}`;
}

function getTodayFormatted(): string {
  return new Date().toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function buildProblemsBatch(
  mode: TrainingMode,
  digits: DigitCount,
  rows: number,
  count: number
): GeneratedProblem[] {
  const safeCount = Math.max(1, Math.min(120, count));
  return Array.from({ length: safeCount }, () => generateProblem(mode, digits, rows));
}

export const WorksheetView: React.FC<WorksheetViewProps> = ({
  defaultStudentName,
  studentPoints,
  onWorksheetFinished,
  onOpenWorksheetResult,
}) => {
  const [mode, setMode] = useState<TrainingMode>('simple');
  const [digits, setDigits] = useState<DigitCount>(1);
  const [rows, setRows] = useState<number>(4);
  const [exampleCount, setExampleCount] = useState<number>(50);
  const [studentName, setStudentName] = useState<string>(defaultStudentName);
  const [dateLabel, setDateLabel] = useState<string>(() => getTodayFormatted());
  const [taskCode, setTaskCode] = useState<string>(() => generateTaskCode());
  const [showAnswersOnScreen, setShowAnswersOnScreen] = useState<boolean>(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState<boolean>(false);
  const [problems, setProblems] = useState<GeneratedProblem[]>(() =>
    buildProblemsBatch('simple', 1, 4, 50)
  );
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submittedResult, setSubmittedResult] = useState<WorksheetResultPayload | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const modeMeta = getModeMeta(mode);

  const regenerate = (
    nextMode: TrainingMode = mode,
    nextDigits: DigitCount = digits,
    nextRows: number = rows,
    nextCount: number = exampleCount
  ) => {
    const meta = getModeMeta(nextMode);
    const effectiveDigits =
      meta.minDigits && nextDigits < meta.minDigits ? meta.minDigits : nextDigits;
    setMode(nextMode);
    setDigits(effectiveDigits);
    setRows(nextRows);
    setExampleCount(nextCount);
    setTaskCode(generateTaskCode());
    setProblems(buildProblemsBatch(nextMode, effectiveDigits, nextRows, nextCount));
    setAnswers({});
    setSubmittedResult(null);
    setCopiedLink(false);
  };

  // Chunk problems into blocks of 10 columns matching the worksheet photo
  const blocks = useMemo(() => {
    const out: { startIndex: number; items: GeneratedProblem[] }[] = [];
    for (let i = 0; i < problems.length; i += 10) {
      out.push({ startIndex: i, items: problems.slice(i, i + 10) });
    }
    return out;
  }, [problems]);

  const handleAnswerChange = (globalIndex: number, rawVal: string) => {
    if (submittedResult) return;
    if (/^-?\d*$/.test(rawVal)) {
      setAnswers((prev) => ({ ...prev, [globalIndex]: rawVal }));
    }
  };

  const handleAnswerKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, globalIndex: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const nextInput = inputRefs.current[globalIndex + 1];
      if (nextInput) {
        nextInput.focus();
      }
    }
  };

  const handleFinishWorksheet = () => {
    if (submittedResult) return;
    const payload = buildWorksheetResultPayload({
      taskCode: taskCode.trim() || generateTaskCode(),
      studentName,
      dateLabel: dateLabel.trim() || getTodayFormatted(),
      mode,
      digits,
      rows,
      problems,
      answers,
    });

    const nextTotalPoints = Math.max(0, studentPoints + payload.finalScore);
    const earnedTrophy =
      payload.finalScore > 0 &&
      Math.floor(nextTotalPoints / POINTS_PER_TROPHY) >
        Math.floor(studentPoints / POINTS_PER_TROPHY);

    if (earnedTrophy) {
      playTrophyFanfare();
    } else {
      playResultSound(payload.accuracyPct >= 70);
    }

    setSubmittedResult(payload);
    setShowAnswersOnScreen(false);
    onWorksheetFinished(payload);
  };

  const handleCopyResultLink = async () => {
    if (!submittedResult) return;
    const url = buildWorksheetShareUrl(submittedResult);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  const handleDownloadPdf = async (withAnswers: boolean) => {
    setIsGeneratingPdf(true);
    try {
      await generateWorksheetPdf({
        studentName: studentName.trim(),
        taskCode: taskCode.trim() || generateTaskCode(),
        dateLabel: dateLabel.trim() || getTodayFormatted(),
        mode,
        digits,
        rows,
        problems,
        withAnswers,
      });
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const numRowsInGrid = modeMeta.supportsSequence ? rows : 2;
  const filledCount = useMemo(
    () =>
      problems.filter((_, i) => {
        const v = (answers[i] ?? '').trim();
        return v !== '' && v !== '-';
      }).length,
    [problems, answers]
  );

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Configuration Controls (Hidden on Print) */}
      <div className="no-print mb-7">
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
              Письменный формат · Бланк
            </h1>
            <p className="mt-1 text-sm text-stone-600">
              Решайте примеры прямо в пустых ячейках таблицы или скачайте бланк в PDF для печати.
            </p>
          </div>

          <button
            type="button"
            onClick={() => regenerate()}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-5 py-2.5 font-display text-sm font-bold text-stone-900 shadow-xs transition-colors cursor-pointer shrink-0 min-h-[44px]"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Сформировать новые примеры</span>
          </button>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
          {/* Row 1: Level, Student Name, Date, Task Code */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Уровень сложности
              </label>
              <select
                value={mode}
                onChange={(e) => regenerate(e.target.value as TrainingMode, digits, rows, exampleCount)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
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
                Имя и фамилия ученика
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="Введите имя ученика"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Дата занятия
              </label>
              <input
                type="text"
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="ДД.ММ.ГГГГ"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px] tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Код задания
              </label>
              <input
                type="text"
                value={taskCode}
                onChange={(e) => setTaskCode(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm font-semibold text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>
          </div>

          <div className="border-t border-stone-100" />

          {/* Row 2: Digits, Example Count, Rows */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
            <div>
              <div className="text-xs font-semibold text-stone-700 mb-2">Разрядность</div>
              <div className="flex flex-wrap gap-2">
                {DIGIT_OPTIONS.filter((d) =>
                  modeMeta.minDigits ? d >= modeMeta.minDigits : true
                ).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => regenerate(mode, d, rows, exampleCount)}
                    className={`w-11 h-10 rounded-lg border font-mono text-sm font-semibold tabular-nums cursor-pointer transition-colors ${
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
                    onClick={() => regenerate(mode, digits, rows, cnt)}
                    className={`px-2.5 h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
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
                  aria-label="Своё количество примеров"
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (!Number.isNaN(v) && v >= 1 && v <= 120) {
                      regenerate(mode, digits, rows, v);
                    }
                  }}
                  className="w-16 h-10 rounded-lg border border-stone-300 bg-white px-2 text-center font-mono text-xs font-semibold tabular-nums outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {modeMeta.supportsSequence && (
              <div>
                <div className="text-xs font-semibold text-stone-700 mb-2">
                  Количество рядов ({rows})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ROW_OPTIONS.slice(0, 10).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => regenerate(mode, digits, r, exampleCount)}
                      className={`w-9 h-10 rounded-lg border font-mono text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                        rows === r
                          ? 'border-amber-500 bg-amber-50 text-stone-900 ring-1 ring-amber-500'
                          : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                  <select
                    value={rows}
                    aria-label="Выбрать количество рядов"
                    onChange={(e) => regenerate(mode, digits, Number(e.target.value), exampleCount)}
                    className="h-10 rounded-lg border border-stone-300 bg-white px-2 font-mono text-xs font-semibold text-stone-800 outline-none focus:border-amber-500"
                  >
                    {ROW_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r} ряд.
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-stone-100" />

          {/* Row 3: Export, Print & Finish Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={() => handleDownloadPdf(false)}
                className="inline-flex items-center gap-2 rounded-lg bg-stone-900 hover:bg-stone-800 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white cursor-pointer disabled:opacity-60 min-h-[42px]"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>Скачать бланк (PDF)</span>
              </button>

              <button
                type="button"
                disabled={isGeneratingPdf}
                onClick={() => handleDownloadPdf(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-stone-900 cursor-pointer disabled:opacity-60 min-h-[42px]"
              >
                <FileCheck2 className="w-4 h-4 text-amber-700" />
                <span>Скачать ответы для преподавателя (PDF)</span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer min-h-[42px]"
              >
                <Printer className="w-4 h-4 text-stone-600" />
                <span>Распечатать бланк</span>
              </button>
            </div>

            {!submittedResult && (
              <button
                type="button"
                onClick={() => setShowAnswersOnScreen((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer min-h-[40px]"
              >
                {showAnswersOnScreen ? (
                  <>
                    <EyeOff className="w-4 h-4" />
                    <span>Скрыть подсказки</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" />
                    <span>Подсказка ответов (для учителя)</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Banner after pressing «Завершить» */}
      {submittedResult && (
        <div className="no-print mb-7 rounded-2xl border-2 border-amber-300 bg-white p-5 sm:p-7 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Проверка завершена · Код {submittedResult.code}
              </div>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-stone-900">
                Результаты письменного задания
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyResultLink}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2.5 text-xs sm:text-sm font-bold text-stone-900 shadow-xs cursor-pointer min-h-[42px]"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-emerald-800" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>
                  {copiedLink ? 'Ссылка скопирована!' : 'Скопировать ссылку на результат'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => onOpenWorksheetResult(submittedResult)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer min-h-[42px]"
              >
                <ExternalLink className="w-4 h-4 text-amber-700" />
                <span>Открыть страницу отчёта</span>
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Всего примеров</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {submittedResult.totalCount}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="text-xs font-medium text-emerald-800">Правильных</div>
              <div className="mt-1 font-display text-2xl font-bold text-emerald-800 tabular-nums">
                {submittedResult.correctCount}
              </div>
            </div>

            <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
              <div className="text-xs font-medium text-red-800">Неправильных</div>
              <div className="mt-1 font-display text-2xl font-bold text-red-800 tabular-nums">
                {submittedResult.wrongCount}
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-600">Пропущено</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-700 tabular-nums">
                {submittedResult.skippedCount}
              </div>
            </div>

            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-600">Процент верных</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {submittedResult.accuracyPct}%
              </div>
            </div>

            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
              <div className="text-xs font-medium text-amber-900">Итоговый балл</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {submittedResult.finalScore > 0
                  ? `+${submittedResult.finalScore}`
                  : submittedResult.finalScore}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Interactive & Printable A4 Worksheet Grid */}
      <div className="print-only-sheet mx-auto max-w-[920px] rounded-xl border border-stone-300 bg-white p-6 sm:p-10 shadow-sm">
        {/* Worksheet Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-300 pb-4">
          <div className="flex items-center gap-3.5">
            <BrandLogo size="md" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-black">
                БҮРКІТ оқу орталығы · Письменное задание
              </h2>
              <div className="mt-0.5 text-xs text-stone-600">
                {modeMeta.shortTitle} · {digits} разр. · {problems.length} прим.
                {modeMeta.supportsSequence ? ` · ${rows} ряд.` : ''}
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-stone-500">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="w-3 h-3 text-amber-600" />
                  87476950523
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <MessageCircle className="w-3 h-3 text-emerald-600" />
                  WhatsApp: 87476950523
                </span>
                <span className="inline-flex items-center gap-1">
                  <Instagram className="w-3 h-3 text-amber-600" />
                  @burkit_oku_ortalygy
                </span>
              </div>
            </div>
          </div>

          {!submittedResult && (
            <div className="no-print text-xs font-mono text-stone-500 tabular-nums">
              Заполнено: {filledCount} / {problems.length}
            </div>
          )}
        </div>

        {/* Metadata Strip (Student, Code, Date) */}
        <div className="mt-3 mb-5 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm text-stone-800">
          <div>
            <span className="text-stone-500">Ученик: </span>
            <span className="font-semibold text-black">
              {studentName || '_______________________'}
            </span>
          </div>
          <div className="sm:text-center">
            <span className="text-stone-500">Код задания: </span>
            <span className="font-mono font-bold text-black">{taskCode}</span>
          </div>
          <div className="sm:text-right">
            <span className="text-stone-500">Дата: </span>
            <span className="font-mono font-semibold text-black tabular-nums">{dateLabel}</span>
          </div>
        </div>

        {/* Numbered 10-Column Tables with Interactive Answer Inputs */}
        <div className="space-y-5">
          {blocks.map((block) => (
            <div key={block.startIndex} className="worksheet-block overflow-x-auto">
              <table className="w-full border-collapse table-fixed min-w-[640px]">
                <tbody>
                  {/* Index Row: 1., 2., ..., 10. */}
                  <tr className="bg-stone-50">
                    {block.items.map((_, idx) => (
                      <td
                        key={idx}
                        className="border border-stone-400 px-1.5 py-0.5 text-left font-mono text-[11px] font-semibold text-stone-500 tabular-nums"
                      >
                        {block.startIndex + idx + 1}.
                      </td>
                    ))}
                  </tr>

                  {/* Stacked Numbers Rows */}
                  {Array.from({ length: numRowsInGrid }).map((_, rIdx) => (
                    <tr key={rIdx}>
                      {block.items.map((prob, cIdx) => {
                        let cellText = '';
                        if (prob.kind === 'sequence') {
                          const val = prob.sequence[rIdx];
                          cellText =
                            rIdx === 0
                              ? `${val}`
                              : val >= 0
                                ? `${val}`
                                : `-${Math.abs(val)}`;
                        } else {
                          const a = prob.operands?.[0] ?? prob.sequence[0];
                          const b = prob.operands?.[1] ?? prob.sequence[1];
                          const op = prob.operator ?? '×';
                          cellText = rIdx === 0 ? `${a}` : `${op} ${b}`;
                        }

                        return (
                          <td
                            key={cIdx}
                            className={`border border-stone-400 px-1 py-1 text-center font-display font-bold text-black tabular-nums leading-tight ${
                              digits >= 4
                                ? 'text-sm sm:text-base'
                                : digits === 3
                                  ? 'text-base sm:text-lg'
                                  : 'text-lg sm:text-xl'
                            }`}
                          >
                            {cellText}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {/* Interactive Answer Input Row (with Green/Red grading after Finish) */}
                  <tr>
                    {block.items.map((prob, cIdx) => {
                      const globalIdx = block.startIndex + cIdx;
                      const valStr = answers[globalIdx] ?? '';
                      const trimmed = valStr.trim();
                      const hasAnswer = trimmed !== '' && trimmed !== '-';
                      const isCorrect =
                        submittedResult !== null &&
                        hasAnswer &&
                        Number(trimmed) === prob.correctAnswer;
                      const isWrong =
                        submittedResult !== null &&
                        hasAnswer &&
                        Number(trimmed) !== prob.correctAnswer;

                      return (
                        <td
                          key={cIdx}
                          className={`border p-0 h-8 transition-colors ${
                            isCorrect
                              ? 'border-emerald-500 bg-emerald-100/80'
                              : isWrong
                                ? 'border-red-500 bg-red-100/80'
                                : 'border-stone-400 bg-white'
                          }`}
                        >
                          <input
                            ref={(el) => {
                              inputRefs.current[globalIdx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            readOnly={submittedResult !== null}
                            value={valStr}
                            onChange={(e) => handleAnswerChange(globalIdx, e.target.value)}
                            onKeyDown={(e) => handleAnswerKeyDown(e, globalIdx)}
                            aria-label={`Ответ к примеру ${globalIdx + 1}`}
                            placeholder=""
                            className={`w-full h-8 text-center font-mono text-sm font-bold tabular-nums outline-none bg-transparent print:text-transparent ${
                              isCorrect
                                ? 'text-emerald-900'
                                : isWrong
                                  ? 'text-red-900'
                                  : 'text-stone-900 focus:bg-amber-50/70'
                            }`}
                          />
                        </td>
                      );
                    })}
                  </tr>

                  {/* Second Row: Blank on print/blank mode, OR shows Teacher Answer / Graded Reference */}
                  <tr className={showAnswersOnScreen ? 'bg-amber-50' : 'bg-white'}>
                    {block.items.map((prob, cIdx) => {
                      const globalIdx = block.startIndex + cIdx;
                      const trimmed = (answers[globalIdx] ?? '').trim();
                      const hasAnswer = trimmed !== '' && trimmed !== '-';
                      const isCorrect =
                        submittedResult !== null &&
                        hasAnswer &&
                        Number(trimmed) === prob.correctAnswer;

                      let secondRowText = '';
                      if (submittedResult !== null) {
                        secondRowText = isCorrect ? '✓' : `отв: ${prob.correctAnswer}`;
                      } else if (showAnswersOnScreen) {
                        secondRowText = `${prob.correctAnswer}`;
                      }

                      return (
                        <td
                          key={cIdx}
                          className={`border border-stone-400 h-7 px-1 text-center font-mono text-[11px] font-semibold tabular-nums ${
                            submittedResult !== null
                              ? isCorrect
                                ? 'text-emerald-700 bg-emerald-50/40'
                                : 'text-stone-700 bg-stone-50'
                              : 'text-amber-900'
                          }`}
                        >
                          <span className="print:hidden">{secondRowText}</span>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom «Завершить» CTA Bar (Hidden on Print) */}
      <div className="no-print mt-7 flex flex-col sm:flex-row items-center justify-between gap-4 max-w-[920px] mx-auto">
        <div className="text-xs sm:text-sm text-stone-600 tabular-nums">
          {submittedResult ? (
            <span>
              Работа проверена: <strong>{submittedResult.correctCount}</strong> верно ·{' '}
              <strong>{submittedResult.wrongCount}</strong> ошибок ·{' '}
              <strong>{submittedResult.skippedCount}</strong> пропущено
            </span>
          ) : (
            <span>
              Заполнено ответов: <strong>{filledCount}</strong> из{' '}
              <strong>{problems.length}</strong> (нажмите Enter для перехода к следующему примеру)
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {submittedResult ? (
            <>
              <button
                type="button"
                onClick={handleCopyResultLink}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-6 py-3 font-display text-sm font-bold text-stone-900 shadow-xs cursor-pointer min-h-[46px]"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-emerald-800" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>
                  {copiedLink ? 'Ссылка скопирована!' : 'Скопировать ссылку на результат'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => regenerate()}
                className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-5 py-3 text-sm font-semibold text-stone-800 cursor-pointer min-h-[46px]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Новый бланк</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleFinishWorksheet}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-8 py-3 font-display text-sm sm:text-base font-bold text-white shadow-xs transition-colors cursor-pointer min-h-[48px]"
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>Завершить</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
};
