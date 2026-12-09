import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Delete,
  Send,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  GeneratedProblem,
  HomeworkAssignment,
  HomeworkAttempt,
  POINTS_PER_TROPHY,
  SolvedExampleDetail,
  Student,
} from '../types/trainer';
import { generateProblem, getModeMeta } from '../utils/mathEngine';
import {
  playResultSound,
  playTickSound,
  playTrophyFanfare,
} from '../utils/sound';
import { copyTextToClipboard } from '../utils/awardShare';
import { buildHomeworkSubmissionUrl } from '../utils/portalShare';
import { SorobanAbacus } from './SorobanAbacus';

interface HomeworkRunnerViewProps {
  assignment: HomeworkAssignment;
  student: Student;
  onComplete: (attemptInput: Omit<HomeworkAttempt, 'id' | 'completedAt'>) => HomeworkAttempt;
  onExit: () => void;
}

type TrainerPhase = 'countdown' | 'flashing' | 'answering' | 'done';

export const HomeworkRunnerView: React.FC<HomeworkRunnerViewProps> = ({
  assignment,
  student,
  onComplete,
  onExit,
}) => {
  const modeMeta = getModeMeta(assignment.mode);
  const startedAtRef = useRef<number>(Date.now());
  const [elapsedSec, setElapsedSec] = useState<number>(0);

  // Generated batch of problems
  const [problems] = useState<GeneratedProblem[]>(() =>
    Array.from({ length: assignment.exampleCount }, () =>
      generateProblem(assignment.mode, assignment.digits, assignment.rows)
    )
  );

  // Completed attempt state
  const [savedAttempt, setSavedAttempt] = useState<HomeworkAttempt | null>(null);
  const [copiedSync, setCopiedSync] = useState<boolean>(false);

  // --- WORKSHEET MODE STATE ---
  const [sheetAnswers, setSheetAnswers] = useState<Record<number, string>>({});
  const sheetInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // --- TRAINER MODE STATE ---
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [phase, setPhase] = useState<TrainerPhase>(() =>
    modeMeta.supportsSequence ? 'countdown' : 'answering'
  );
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [flashIdx, setFlashIdx] = useState<number>(0);
  const [isBlankGap, setIsBlankGap] = useState<boolean>(false);
  const [userInput, setUserInput] = useState<string>('');
  const [collectedTrainerDetails, setCollectedTrainerDetails] = useState<SolvedExampleDetail[]>([]);
  const trainerInputRef = useRef<HTMLInputElement | null>(null);

  const currentProblem = problems[currentIdx];

  // Live timer while unfinished
  useEffect(() => {
    if (savedAttempt) return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)));
    }, 1000);
    return () => window.clearInterval(id);
  }, [savedAttempt]);

  // Trainer Countdown (red seconds)
  useEffect(() => {
    if (assignment.format !== 'trainer' || phase !== 'countdown' || savedAttempt) return;
    playTickSound(true);
    if (countdownNum <= 1) {
      const t = window.setTimeout(() => {
        setFlashIdx(0);
        setIsBlankGap(false);
        setPhase('flashing');
      }, 650);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setCountdownNum((c) => c - 1), 650);
    return () => window.clearTimeout(t);
  }, [assignment.format, phase, countdownNum, savedAttempt]);

  // Trainer Sequence Flashing
  useEffect(() => {
    if (assignment.format !== 'trainer' || phase !== 'flashing' || savedAttempt) return;
    if (!currentProblem) return;

    const seq = currentProblem.sequence;
    if (flashIdx >= seq.length) {
      setPhase('answering');
      return;
    }

    const totalMs = Math.max(100, Math.round(assignment.speed * 1000));
    const showMs = Math.max(80, Math.round(totalMs * 0.85));
    const gapMs = Math.max(20, totalMs - showMs);

    if (!isBlankGap) {
      playTickSound(false);
      const t = window.setTimeout(() => setIsBlankGap(true), showMs);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => {
      setIsBlankGap(false);
      setFlashIdx((i) => i + 1);
    }, gapMs);
    return () => window.clearTimeout(t);
  }, [
    assignment.format,
    assignment.speed,
    phase,
    flashIdx,
    isBlankGap,
    currentProblem,
    savedAttempt,
  ]);

  useEffect(() => {
    if (assignment.format === 'trainer' && phase === 'answering') {
      trainerInputRef.current?.focus();
    }
  }, [assignment.format, phase, currentIdx]);

  const finalizeHomework = (details: SolvedExampleDetail[]) => {
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const totalCount = details.length;
    const correctCount = details.filter((d) => d.isCorrect).length;
    const skippedCount = details.filter((d) => d.userAnswer === null).length;
    const wrongCount = totalCount - correctCount - skippedCount;
    const finalScore = correctCount - wrongCount * 2;
    const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

    const prevTrophies = Math.floor(student.points / POINTS_PER_TROPHY);
    const nextPoints = Math.max(0, student.points + finalScore);
    const earnedTrophy = Math.floor(nextPoints / POINTS_PER_TROPHY) > prevTrophies;

    if (earnedTrophy) {
      playTrophyFanfare();
    } else {
      playResultSound(accuracyPct >= 70);
    }

    const created = onComplete({
      assignmentId: assignment.id,
      teacherId: assignment.teacherId,
      studentId: student.id,
      format: assignment.format,
      mode: assignment.mode,
      digits: assignment.digits,
      rows: assignment.rows,
      speed: assignment.speed,
      exampleCount: assignment.exampleCount,
      durationSec,
      totalCount,
      correctCount,
      wrongCount,
      skippedCount,
      accuracyPct,
      finalScore,
      examples: details,
    });
    setSavedAttempt(created);
  };

  // --- TRAINER SUBMIT SINGLE EXAMPLE ---
  const handleSubmitTrainerExample = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentProblem || savedAttempt) return;
    const trimmed = userInput.trim();
    const parsed = trimmed === '' || trimmed === '-' ? null : Number(trimmed);
    const validUser = parsed !== null && !Number.isNaN(parsed) ? parsed : null;
    const ok = validUser !== null && validUser === currentProblem.correctAnswer;

    playResultSound(ok);

    const detail: SolvedExampleDetail = {
      index: currentIdx + 1,
      expressionLabel: currentProblem.expressionLabel,
      sequence: currentProblem.sequence,
      kind: currentProblem.kind,
      operator: currentProblem.operator,
      userAnswer: validUser,
      correctAnswer: currentProblem.correctAnswer,
      isCorrect: ok,
    };

    const nextCollected = [...collectedTrainerDetails, detail];
    setCollectedTrainerDetails(nextCollected);
    setUserInput('');

    if (currentIdx + 1 >= problems.length) {
      setPhase('done');
      finalizeHomework(nextCollected);
    } else {
      setCurrentIdx((i) => i + 1);
      setCountdownNum(3);
      setFlashIdx(0);
      setIsBlankGap(false);
      setPhase(modeMeta.supportsSequence ? 'countdown' : 'answering');
    }
  };

  // --- WORKSHEET SUBMIT ALL ---
  const handleFinishWorksheet = () => {
    if (savedAttempt) return;
    const details: SolvedExampleDetail[] = problems.map((prob, idx) => {
      const raw = (sheetAnswers[idx] ?? '').trim();
      const parsed = raw === '' || raw === '-' ? null : Number(raw);
      const validUser = parsed !== null && !Number.isNaN(parsed) ? parsed : null;
      const isOk = validUser !== null && validUser === prob.correctAnswer;
      return {
        index: idx + 1,
        expressionLabel: prob.expressionLabel,
        sequence: prob.sequence,
        kind: prob.kind,
        operator: prob.operator,
        userAnswer: validUser,
        correctAnswer: prob.correctAnswer,
        isCorrect: isOk,
      };
    });
    finalizeHomework(details);
  };

  const handleCopyTeacherSync = async () => {
    if (!savedAttempt) return;
    const url = buildHomeworkSubmissionUrl(student.name, savedAttempt);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedSync(true);
      window.setTimeout(() => setCopiedSync(false), 2600);
    }
  };

  // Worksheet 10-column chunks
  const sheetBlocks = useMemo(() => {
    const out: { startIndex: number; items: GeneratedProblem[] }[] = [];
    for (let i = 0; i < problems.length; i += 10) {
      out.push({ startIndex: i, items: problems.slice(i, i + 10) });
    }
    return out;
  }, [problems]);

  const numRowsInGrid = modeMeta.supportsSequence ? assignment.rows : 2;

  const showAbacusForFlash =
    assignment.format === 'trainer' &&
    phase === 'flashing' &&
    currentProblem &&
    (assignment.displayMode === 'abacus' ||
      (assignment.displayMode === 'mixed' && flashIdx % 2 === 1));

  // === FINISHED SUMMARY VIEW ===
  if (savedAttempt) {
    return (
      <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
        <div className="rounded-2xl border-2 border-emerald-300 bg-white p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Домашнее задание выполнено и сохранено!
              </div>
              <h1 className="mt-1 font-display text-2xl font-bold text-stone-900">
                {assignment.title}
              </h1>
              <div className="mt-1 text-xs sm:text-sm text-stone-600">
                {modeMeta.shortTitle} · {assignment.digits} разр. · {assignment.exampleCount}{' '}
                примеров
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleCopyTeacherSync}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2.5 text-xs sm:text-sm font-bold text-stone-900 cursor-pointer min-h-[42px]"
              >
                {copiedSync ? (
                  <Check className="w-4 h-4 text-emerald-800" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {copiedSync
                    ? 'Ссылка результата скопирована!'
                    : 'Отправить результат учителю (ссылка)'}
                </span>
              </button>

              <button
                type="button"
                onClick={onExit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[42px]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>К домашним заданиям</span>
              </button>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Примеров</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {savedAttempt.totalCount}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
              <div className="text-xs font-medium text-emerald-800">Правильных</div>
              <div className="mt-1 font-display text-2xl font-bold text-emerald-800 tabular-nums">
                {savedAttempt.correctCount}
              </div>
            </div>
            <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
              <div className="text-xs font-medium text-red-800">Ошибок</div>
              <div className="mt-1 font-display text-2xl font-bold text-red-800 tabular-nums">
                {savedAttempt.wrongCount}
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Пропущено</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-700 tabular-nums">
                {savedAttempt.skippedCount}
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
              <div className="text-xs text-stone-500">Точность</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {savedAttempt.accuracyPct}%
              </div>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5">
              <div className="text-xs font-medium text-amber-900">Итоговый балл</div>
              <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
                {savedAttempt.finalScore > 0
                  ? `+${savedAttempt.finalScore}`
                  : savedAttempt.finalScore}
              </div>
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <th className="py-2.5 px-3">№</th>
                  <th className="py-2.5 px-3">Пример</th>
                  <th className="py-2.5 px-3 text-right">Ваш ответ</th>
                  <th className="py-2.5 px-3 text-right">Правильный</th>
                  <th className="py-2.5 px-3">Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {savedAttempt.examples.map((ex) => (
                  <tr key={ex.index} className={ex.isCorrect ? 'bg-white' : 'bg-red-50/40'}>
                    <td className="py-2 px-3 font-mono text-stone-500 tabular-nums">
                      {ex.index}.
                    </td>
                    <td className="py-2 px-3 font-mono font-semibold text-stone-900">
                      {ex.expressionLabel}
                    </td>
                    <td
                      className={`py-2 px-3 text-right font-mono font-bold tabular-nums ${
                        ex.isCorrect ? 'text-emerald-700' : 'text-red-700'
                      }`}
                    >
                      {ex.userAnswer !== null ? ex.userAnswer : '—'}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-stone-900 tabular-nums">
                      {ex.correctAnswer}
                    </td>
                    <td className="py-2 px-3">
                      {ex.isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Верно
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                          <XCircle className="w-3.5 h-3.5" /> Ошибка
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  // === ACTIVE WORKSHEET ASSIGNMENT RUNNER ===
  if (assignment.format === 'worksheet') {
    return (
      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer mb-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Назад к заданиям</span>
            </button>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-stone-900">
              {assignment.title}
            </h1>
            <div className="text-xs sm:text-sm text-stone-600">
              Письменный формат · {modeMeta.shortTitle} · {assignment.digits} разр. ·{' '}
              {assignment.rows} ряд. · {assignment.exampleCount} прим.
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-white px-3.5 py-2 font-mono text-sm font-bold text-stone-800 tabular-nums">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>
              {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:
              {String(elapsedSec % 60).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-stone-300 bg-white p-4 sm:p-8 space-y-5">
          {sheetBlocks.map((block) => (
            <div key={block.startIndex} className="overflow-x-auto">
              <table className="w-full border-collapse table-fixed min-w-[600px]">
                <tbody>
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
                            className="border border-stone-400 px-1 py-1 text-center font-display text-lg font-bold text-black tabular-nums leading-tight"
                          >
                            {cellText}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  <tr>
                    {block.items.map((_, cIdx) => {
                      const globalIdx = block.startIndex + cIdx;
                      return (
                        <td key={cIdx} className="border border-stone-400 p-0 h-9 bg-white">
                          <input
                            ref={(el) => {
                              sheetInputRefs.current[globalIdx] = el;
                            }}
                            type="text"
                            inputMode="numeric"
                            value={sheetAnswers[globalIdx] ?? ''}
                            onChange={(e) => {
                              if (/^-?\d*$/.test(e.target.value)) {
                                setSheetAnswers((prev) => ({
                                  ...prev,
                                  [globalIdx]: e.target.value,
                                }));
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                sheetInputRefs.current[globalIdx + 1]?.focus();
                              }
                            }}
                            aria-label={`Ответ к примеру ${globalIdx + 1}`}
                            className="w-full h-9 text-center font-mono text-sm font-bold text-stone-900 outline-none focus:bg-amber-50/70 tabular-nums"
                          />
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleFinishWorksheet}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-8 py-3 font-display text-sm sm:text-base font-bold text-white cursor-pointer min-h-[48px]"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Завершить и отправить результат</span>
          </button>
        </div>
      </section>
    );
  }

  // === ACTIVE TRAINER ASSIGNMENT RUNNER ===
  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Назад к заданиям</span>
        </button>

        <div className="flex items-center gap-3 text-xs sm:text-sm font-mono tabular-nums">
          <span className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-1 font-bold text-stone-900">
            Пример {currentIdx + 1} из {problems.length}
          </span>
          <span className="inline-flex items-center gap-1 text-stone-600">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            {String(Math.floor(elapsedSec / 60)).padStart(2, '0')}:
            {String(elapsedSec % 60).padStart(2, '0')}
          </span>
        </div>
      </div>

      {/* Stage Card */}
      <div className="rounded-2xl border border-stone-200 bg-white shadow-sm min-h-[340px] flex flex-col items-center justify-center p-6 sm:p-10">
        {phase === 'countdown' && (
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-widest text-stone-400 mb-3">
              Приготовьтесь
            </div>
            <div className="font-display text-8xl sm:text-9xl font-extrabold text-red-600 tabular-nums leading-none">
              {countdownNum}
            </div>
          </div>
        )}

        {phase === 'flashing' && currentProblem && (
          <div className="w-full flex flex-col items-center justify-center">
            {isBlankGap ? (
              <div className="h-36 sm:h-44" aria-hidden="true" />
            ) : showAbacusForFlash ? (
              <div className="flex flex-col items-center">
                <SorobanAbacus
                  value={currentProblem.sequence[flashIdx] ?? 0}
                  columns={Math.max(assignment.digits + 1, 3)}
                  interactive={false}
                  showSignBadge={true}
                />
              </div>
            ) : (
              <div className="font-display text-7xl sm:text-9xl font-extrabold text-black tabular-nums tracking-tight leading-none select-none">
                {(() => {
                  const val = currentProblem.sequence[flashIdx] ?? 0;
                  if (flashIdx === 0) return `${val}`;
                  return val >= 0 ? `+${val}` : `−${Math.abs(val)}`;
                })()}
              </div>
            )}
            <div className="mt-8 flex items-center gap-1.5">
              {currentProblem.sequence.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === flashIdx
                      ? 'w-5 bg-stone-900'
                      : idx < flashIdx
                        ? 'w-2 bg-stone-400'
                        : 'w-2 bg-stone-200'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {phase === 'answering' && currentProblem && (
          <form
            onSubmit={handleSubmitTrainerExample}
            className="w-full max-w-sm flex flex-col items-center gap-5"
          >
            {currentProblem.kind === 'operation' ? (
              <div className="font-display text-5xl sm:text-6xl font-extrabold text-black tabular-nums">
                {currentProblem.expressionLabel} = ?
              </div>
            ) : (
              <div className="text-sm font-medium text-stone-600">
                Введите ваш ответ (пример {currentIdx + 1} из {problems.length})
              </div>
            )}

            <input
              ref={trainerInputRef}
              type="text"
              inputMode="numeric"
              value={userInput}
              onChange={(e) => {
                if (/^-?\d*$/.test(e.target.value)) setUserInput(e.target.value);
              }}
              placeholder="?"
              className="w-full h-16 rounded-xl border-2 border-stone-300 text-center font-mono text-4xl font-bold text-black outline-none focus:border-amber-500 tabular-nums"
            />

            {/* Touch-friendly keypad for phones */}
            <div className="grid grid-cols-3 gap-2 w-full sm:hidden">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '-', '0'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setUserInput((prev) => (prev.length < 8 ? prev + k : prev))}
                  className="h-12 rounded-lg border border-stone-200 bg-stone-50 font-mono text-xl font-bold text-stone-900 active:bg-amber-100"
                >
                  {k}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setUserInput((prev) => prev.slice(0, -1))}
                aria-label="Стереть"
                className="h-12 rounded-lg border border-stone-200 bg-stone-100 flex items-center justify-center text-stone-700"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#F7B940] hover:bg-[#F3AA22] py-3.5 font-display text-base font-bold text-stone-900 cursor-pointer min-h-[48px]"
            >
              {currentIdx + 1 >= problems.length ? 'Завершить задание' : 'Следующий пример'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
};
