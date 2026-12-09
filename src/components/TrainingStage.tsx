import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Delete,
  ExternalLink,
  Music,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  GeneratedProblem,
  POINTS_PER_TROPHY,
  SessionRecord,
  Student,
  TrainingConfig,
} from '../types/trainer';
import { generateProblem, getModeMeta } from '../utils/mathEngine';
import {
  playResultSound,
  playTickSound,
  playTrophyFanfare,
  speakNumberRu,
  stopSpeech,
} from '../utils/sound';
import {
  TrophyAwardPayload,
  buildAwardPayloadFromHistory,
  buildAwardShareUrl,
  copyTextToClipboard,
} from '../utils/awardShare';
import { TROPHY_PHOTO_PATH } from './TrophyCertificateView';
import { SorobanAbacus } from './SorobanAbacus';

interface TrainingStageProps {
  config: TrainingConfig;
  student: Student | undefined;
  studentSessions: SessionRecord[];
  studentName: string;
  studentPoints: number;
  studentTrophies: number;
  onBackToModes: () => void;
  onBackToSettings: () => void;
  onRecordSession: (record: Omit<SessionRecord, 'id' | 'timestamp'>) => void;
  onOpenCertificate: (award: TrophyAwardPayload) => void;
  studentId: string;
}

type StagePhase = 'countdown' | 'flashing' | 'answering' | 'result';

export const TrainingStage: React.FC<TrainingStageProps> = ({
  config,
  student,
  studentSessions,
  studentName,
  studentPoints,
  studentTrophies,
  onBackToModes,
  onBackToSettings,
  onRecordSession,
  onOpenCertificate,
  studentId,
}) => {
  const modeMeta = getModeMeta(config.mode);

  const [problem, setProblem] = useState<GeneratedProblem>(() =>
    generateProblem(config.mode, config.digits, config.rows)
  );
  const [phase, setPhase] = useState<StagePhase>(() =>
    modeMeta.supportsSequence ? 'countdown' : 'answering'
  );
  const [countdownNum, setCountdownNum] = useState<number>(3);
  const [flashIndex, setFlashIndex] = useState<number>(0);
  const [isBlankGap, setIsBlankGap] = useState<boolean>(false);
  const [userInput, setUserInput] = useState<string>('');
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [showBreakdown, setShowBreakdown] = useState<boolean>(false);
  const [justEarnedTrophy, setJustEarnedTrophy] = useState<boolean>(false);
  const [awardSnapshot, setAwardSnapshot] = useState<TrophyAwardPayload | null>(null);
  const [linkCopied, setLinkCopied] = useState<boolean>(false);
  const [trophyPhotoErr, setTrophyPhotoErr] = useState<boolean>(false);
  const [score, setScore] = useState<{ correct: number; wrong: number }>({
    correct: 0,
    wrong: 0,
  });

  const answerStartTimeRef = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Start a fresh problem
  const startNextProblem = () => {
    stopSpeech();
    const next = generateProblem(config.mode, config.digits, config.rows);
    setProblem(next);
    setUserInput('');
    setIsCorrect(null);
    setShowBreakdown(false);
    setJustEarnedTrophy(false);
    setAwardSnapshot(null);
    setLinkCopied(false);
    setFlashIndex(0);
    setIsBlankGap(false);
    setElapsedMs(0);
    if (next.kind === 'sequence') {
      setCountdownNum(3);
      setPhase('countdown');
    } else {
      answerStartTimeRef.current = Date.now();
      setPhase('answering');
    }
  };

  // Countdown effect (3 -> 2 -> 1 -> Start flashing)
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdownNum <= 0) {
      setFlashIndex(0);
      setIsBlankGap(false);
      setPhase('flashing');
      return;
    }
    const timer = window.setTimeout(() => {
      setCountdownNum((c) => c - 1);
    }, 380);
    return () => window.clearTimeout(timer);
  }, [phase, countdownNum]);

  // Flashing sequence effect
  useEffect(() => {
    if (phase !== 'flashing' || problem.kind !== 'sequence') return;

    if (flashIndex >= problem.sequence.length) {
      answerStartTimeRef.current = Date.now();
      setPhase('answering');
      return;
    }

    const totalStepMs = Math.max(100, Math.round(config.speed * 1000));
    const gapMs = Math.min(110, Math.round(totalStepMs * 0.16));
    const visibleMs = totalStepMs - gapMs;

    if (!isBlankGap) {
      const currentVal = problem.sequence[flashIndex];
      if (config.soundEnabled) {
        playTickSound(currentVal < 0);
      }
      if (config.voiceEnabled && config.speed >= 0.7) {
        speakNumberRu(currentVal, flashIndex === 0);
      }
      const timer = window.setTimeout(() => {
        setIsBlankGap(true);
      }, visibleMs);
      return () => window.clearTimeout(timer);
    } else {
      const timer = window.setTimeout(() => {
        setIsBlankGap(false);
        setFlashIndex((idx) => idx + 1);
      }, gapMs);
      return () => window.clearTimeout(timer);
    }
  }, [
    phase,
    flashIndex,
    isBlankGap,
    problem,
    config.speed,
    config.soundEnabled,
    config.voiceEnabled,
  ]);

  // Live stopwatch while answering
  useEffect(() => {
    if (phase !== 'answering') return;
    inputRef.current?.focus();
    const interval = window.setInterval(() => {
      setElapsedMs(Date.now() - answerStartTimeRef.current);
    }, 100);
    return () => window.clearInterval(interval);
  }, [phase]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (phase !== 'answering') return;
    const trimmed = userInput.trim();
    if (!trimmed) return;
    const parsed = Number(trimmed);
    if (Number.isNaN(parsed)) return;

    const durationMs = Math.max(150, Date.now() - answerStartTimeRef.current);
    const right = parsed === problem.correctAnswer;
    const nextPoints = right ? studentPoints + 1 : Math.max(0, studentPoints - 2);
    const nextTrophies = Math.floor(nextPoints / POINTS_PER_TROPHY);
    const earnedTrophy =
      right && nextTrophies > Math.floor(studentPoints / POINTS_PER_TROPHY);

    const newSessionPayload: Omit<SessionRecord, 'id' | 'timestamp'> = {
      studentId,
      mode: config.mode,
      displayMode: config.displayMode,
      digits: config.digits,
      speed: config.speed,
      rows: problem.kind === 'sequence' ? config.rows : 2,
      expressionLabel: problem.expressionLabel,
      sequence: problem.sequence,
      correctAnswer: problem.correctAnswer,
      userAnswer: parsed,
      isCorrect: right,
      responseTimeMs: durationMs,
    };

    if (earnedTrophy) {
      const updatedStudent: Student = student
        ? { ...student, points: nextPoints, trophies: nextTrophies }
        : {
            id: studentId,
            teacherId: 'teacher-main',
            name: studentName,
            login: 'student',
            passwordSalt: '',
            passwordHash: '',
            group: 'Общая группа',
            targetSpeedSec: config.speed,
            points: nextPoints,
            trophies: nextTrophies,
            createdAt: new Date().toISOString(),
          };
      const syntheticLatest: SessionRecord = {
        ...newSessionPayload,
        id: `ses-latest-${Date.now()}`,
        timestamp: new Date().toISOString(),
      };
      setAwardSnapshot(
        buildAwardPayloadFromHistory(updatedStudent, [syntheticLatest, ...studentSessions])
      );
      playTrophyFanfare();
    } else if (config.soundEnabled) {
      playResultSound(right);
    }

    setElapsedMs(durationMs);
    setIsCorrect(right);
    setJustEarnedTrophy(earnedTrophy);
    setPhase('result');
    setScore((prev) => ({
      correct: prev.correct + (right ? 1 : 0),
      wrong: prev.wrong + (right ? 0 : 1),
    }));

    onRecordSession(newSessionPayload);
  };

  const handleKeypadPress = (key: string) => {
    if (phase !== 'answering') return;
    if (key === 'backspace') {
      setUserInput((prev) => prev.slice(0, -1));
    } else if (key === '-') {
      setUserInput((prev) => (prev.startsWith('-') ? prev.slice(1) : `-${prev}`));
    } else {
      setUserInput((prev) => (prev.length < 8 ? prev + key : prev));
    }
    inputRef.current?.focus();
  };

  const currentFlashVal = problem.sequence[flashIndex] ?? 0;
  const formattedCurrentFlash =
    flashIndex === 0
      ? `${currentFlashVal}`
      : currentFlashVal >= 0
        ? `${currentFlashVal}`
        : `−${Math.abs(currentFlashVal)}`;

  const showAsAbacus =
    config.displayMode === 'abacus' ||
    (config.displayMode === 'mixed' && flashIndex % 2 === 1);

  const abacusColumns = Math.max(2, config.digits + 1);

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-6 sm:py-10">
      {/* Compact Session Info Header */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-stone-600">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-stone-900">{modeMeta.shortTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{config.digits} разр.</span>
          {problem.kind === 'sequence' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{config.speed.toFixed(1)} сек</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{config.rows} рядов</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-3 text-stone-600 tabular-nums">
          <span>
            Ученик: <span className="font-medium text-stone-900">{studentName}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-xs sm:text-sm font-semibold text-stone-800">
            Баллы: {studentPoints % POINTS_PER_TROPHY}/{POINTS_PER_TROPHY}
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 font-mono text-xs sm:text-sm font-bold text-amber-700">
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            {studentTrophies}
          </span>
        </div>
      </div>

      {/* Main Focal Stage Card (Matching reference screenshot proportions) */}
      <div className="relative flex flex-col items-center justify-center rounded-2xl border border-amber-200/80 bg-white px-6 py-10 sm:px-12 sm:py-14 shadow-[0_10px_35px_-10px_rgba(217,119,6,0.16)] min-h-[300px] sm:min-h-[340px]">
        {/* Celebratory star on correct answer */}
        {phase === 'result' && isCorrect && (
          <div className="mb-3 flex items-center gap-1.5 text-emerald-700 animate-bounce">
            <Star className="w-7 h-7 fill-emerald-500 text-emerald-600" />
          </div>
        )}

        {/* Phase 1: Countdown */}
        {phase === 'countdown' && (
          <div className="flex flex-col items-center text-center">
            <div className="text-sm font-medium text-stone-500 mb-2">
              Приготовьтесь...
            </div>
            <div className="font-display text-7xl sm:text-8xl font-bold text-red-600 tabular-nums">
              {countdownNum > 0 ? countdownNum : 'Старт'}
            </div>
          </div>
        )}

        {/* Phase 2: Flashing numbers / abacus cards */}
        {phase === 'flashing' && (
          <div className="flex flex-col items-center justify-center w-full">
            {isBlankGap ? (
              <div className="h-28 sm:h-36 flex items-center justify-center">
                <span className="w-3 h-3 rounded-full bg-stone-200" />
              </div>
            ) : showAsAbacus ? (
              <div className="flex flex-col items-center">
                <SorobanAbacus
                  value={currentFlashVal}
                  columns={abacusColumns}
                  showSignBadge={flashIndex > 0}
                />
              </div>
            ) : (
              <div
                className={`font-display font-bold tabular-nums leading-none tracking-tight select-none text-black ${
                  config.digits >= 4
                    ? 'text-6xl sm:text-8xl'
                    : 'text-7xl sm:text-[116px]'
                }`}
              >
                {formattedCurrentFlash}
              </div>
            )}

            <div className="mt-6 text-xs font-mono text-stone-400 tabular-nums">
              Шаг {flashIndex + 1} / {problem.sequence.length}
            </div>
          </div>
        )}

        {/* Phase 3: Answering */}
        {phase === 'answering' && (
          <div className="w-full max-w-md flex flex-col items-center">
            {problem.kind === 'operation' ? (
              <div className="mb-6 font-display text-5xl sm:text-7xl font-bold text-black tabular-nums tracking-tight text-center">
                {problem.expressionLabel}
              </div>
            ) : (
              <div className="mb-4 text-center">
                <div className="font-display text-xl sm:text-2xl font-semibold text-stone-800">
                  Введите итоговый ответ
                </div>
                <div className="mt-1 text-xs font-mono text-stone-500 tabular-nums">
                  Время ответа: {(elapsedMs / 1000).toFixed(1)} сек
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="w-full flex flex-col items-center gap-4">
              <input
                ref={inputRef}
                type="text"
                inputMode="numeric"
                value={userInput}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^-?\d*$/.test(val)) setUserInput(val);
                }}
                placeholder="?"
                aria-label="Ваш ответ"
                className="w-48 sm:w-56 text-center font-display text-4xl sm:text-5xl font-bold tabular-nums text-stone-900 bg-stone-50 border-2 border-stone-300 focus:border-amber-500 focus:bg-white rounded-xl py-3 px-4 outline-none transition-colors"
              />

              {/* Compact On-Screen Keypad for Touch & Classroom Boards */}
              <div className="grid grid-cols-6 gap-1.5 w-full max-w-xs sm:max-w-sm">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'].map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => handleKeypadPress(k)}
                    className="h-10 rounded-lg border border-stone-200 bg-stone-50 hover:bg-amber-50 hover:border-amber-300 font-mono text-sm font-semibold text-stone-800 transition-colors cursor-pointer"
                  >
                    {k}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => handleKeypadPress('backspace')}
                  aria-label="Удалить цифру"
                  className="h-10 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 flex items-center justify-center text-stone-700 transition-colors cursor-pointer"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Phase 4: Result Feedback */}
        {phase === 'result' && (
          <div className="flex flex-col items-center text-center w-full">
            <div
              className={`font-display text-7xl sm:text-8xl font-bold tabular-nums leading-none ${
                isCorrect ? 'text-emerald-700' : 'text-red-700'
              }`}
            >
              {problem.correctAnswer}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm sm:text-base font-semibold">
              {isCorrect ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-700">
                  <CheckCircle2 className="w-5 h-5" />
                  Верно! +1 балл · Время: {(elapsedMs / 1000).toFixed(1)} сек
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-red-700">
                  <XCircle className="w-5 h-5" />
                  Ошибка (−2 балла) · Ваш ответ: <span className="tabular-nums">{userInput}</span> · Правильно:{' '}
                  <span className="tabular-nums">{problem.correctAnswer}</span>
                </span>
              )}
            </div>

            {/* Trophy milestone celebration or progress bar */}
            {justEarnedTrophy && awardSnapshot ? (
              <div className="mt-6 w-full max-w-2xl rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-50/70 p-5 sm:p-6 shadow-md text-left">
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  {/* Large Trophy Photo */}
                  <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden border-2 border-amber-300 bg-white shadow-sm shrink-0 flex items-center justify-center">
                    {trophyPhotoErr ? (
                      <Trophy className="w-24 h-24 text-amber-500" />
                    ) : (
                      <img
                        src={TROPHY_PHOTO_PATH}
                        alt={`Золотой кубок — ${studentName}`}
                        referrerPolicy="no-referrer"
                        onError={() => setTrophyPhotoErr(true)}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Award Info & Copy Link Actions */}
                  <div className="flex-1 text-center sm:text-left">
                    <div className="text-xs font-bold uppercase tracking-wider text-amber-700">
                      Награда вручена · Кубок №{awardSnapshot.trophyNumber}
                    </div>
                    <h3 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-stone-900">
                      Поздравляем, {studentName}!
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-700">
                      Вы набрали <strong className="tabular-nums">100 баллов</strong> и заработали
                      новый золотой кубок. Поделитесь ссылкой с родителями и преподавателем!
                    </p>

                    <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                      <button
                        type="button"
                        onClick={async () => {
                          const url = buildAwardShareUrl(awardSnapshot);
                          const ok = await copyTextToClipboard(url);
                          if (ok) {
                            setLinkCopied(true);
                            window.setTimeout(() => setLinkCopied(false), 2600);
                          }
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2.5 text-sm font-bold text-stone-900 shadow-xs transition-colors cursor-pointer min-h-[42px]"
                      >
                        {linkCopied ? (
                          <Check className="w-4 h-4 text-emerald-800" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                        <span>{linkCopied ? 'Ссылка скопирована!' : 'Скопировать ссылку'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenCertificate(awardSnapshot)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer min-h-[42px]"
                      >
                        <ExternalLink className="w-4 h-4 text-amber-700" />
                        <span>Открыть сертификат</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => playTrophyFanfare()}
                        title="Повторить торжественную музыку"
                        aria-label="Повторить торжественную музыку"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-2.5 text-xs sm:text-sm font-medium text-stone-700 cursor-pointer min-h-[42px]"
                      >
                        <Music className="w-4 h-4 text-amber-600" />
                        <span className="hidden md:inline">Музыка</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 w-full max-w-xs">
                <div className="flex items-center justify-between text-[11px] font-mono text-stone-500 tabular-nums mb-1">
                  <span>До кубка: {studentPoints % POINTS_PER_TROPHY} / {POINTS_PER_TROPHY}</span>
                  <span>Кубков: {studentTrophies}</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-500 transition-all duration-300"
                    style={{ width: `${studentPoints % POINTS_PER_TROPHY}%` }}
                  />
                </div>
              </div>
            )}

            {/* Expandable Step Breakdown for Teacher/Parent Review */}
            <div className="mt-4 w-full max-w-xl">
              <button
                type="button"
                onClick={() => setShowBreakdown((s) => !s)}
                className="inline-flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                <span>Показать разбор примера</span>
                {showBreakdown ? (
                  <ChevronUp className="w-3.5 h-3.5" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" />
                )}
              </button>
              {showBreakdown && (
                <div className="mt-2.5 rounded-lg border border-stone-200 bg-stone-50 px-4 py-2.5 font-mono text-xs sm:text-sm text-stone-700 tabular-nums break-words">
                  {problem.expressionLabel} = <strong className="text-stone-900">{problem.correctAnswer}</strong>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Control Bar matching reference screenshot */}
      <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onBackToModes();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>К выбору уровня</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopSpeech();
              onBackToSettings();
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 cursor-pointer min-h-[44px]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Параметры</span>
          </button>
        </div>

        {/* Center Action CTA */}
        <div>
          {phase === 'answering' ? (
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={!userInput.trim()}
              className={`rounded-lg px-8 py-3 font-display text-sm sm:text-base font-bold tracking-wide transition-colors min-h-[46px] ${
                userInput.trim()
                  ? 'bg-[#F7B940] hover:bg-[#F3AA22] text-stone-900 cursor-pointer shadow-xs'
                  : 'bg-stone-200 text-stone-500 cursor-not-allowed'
              }`}
            >
              ПРОВЕРИТЬ ОТВЕТ
            </button>
          ) : phase === 'result' ? (
            <button
              type="button"
              onClick={startNextProblem}
              className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-9 py-3 font-display text-sm sm:text-base font-bold tracking-wide text-stone-900 shadow-xs transition-colors cursor-pointer min-h-[46px]"
            >
              <RotateCcw className="w-4 h-4" />
              <span>ЕЩЁ РАЗ</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startNextProblem}
              className="rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-6 py-2.5 text-sm font-medium text-stone-700 cursor-pointer min-h-[44px]"
            >
              Перезапустить пример
            </button>
          )}
        </div>

        {/* Right Score Counter (matching reference 2 / 1 style with explicit accessibility labels) */}
        <div
          className="flex items-center gap-2 rounded-lg border border-amber-300 bg-white px-4 py-2 font-mono text-base font-bold tabular-nums"
          title="Верных ответов / Ошибок за текущую серию"
        >
          <span className="text-emerald-700" aria-label="Верных ответов">
            {score.correct}
          </span>
          <span className="text-stone-400">/</span>
          <span className="text-red-700" aria-label="Ошибок">
            {score.wrong}
          </span>
          <span className="ml-1 text-[11px] font-sans font-normal text-stone-500">
            верно / ош.
          </span>
        </div>
      </div>
    </section>
  );
};
