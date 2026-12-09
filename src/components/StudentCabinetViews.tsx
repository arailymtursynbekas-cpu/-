import React, { useMemo, useState } from 'react';
import {
  BookOpenCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileSpreadsheet,
  Monitor,
  Music,
  Play,
  Send,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  HomeworkAssignment,
  HomeworkAttempt,
  POINTS_PER_TROPHY,
  SessionRecord,
  Student,
} from '../types/trainer';
import { getModeMeta } from '../utils/mathEngine';
import {
  TrophyAwardPayload,
  buildAwardPayloadFromHistory,
  buildAwardShareUrl,
  copyTextToClipboard,
} from '../utils/awardShare';
import { buildHomeworkSubmissionUrl } from '../utils/portalShare';
import { playTrophyFanfare } from '../utils/sound';
import { TROPHY_PHOTO_PATH } from './TrophyCertificateView';

/* =========================================================
 * 1. STUDENT HOMEWORK TAB («Домашние задания»)
 * ========================================================= */
interface StudentHomeworkViewProps {
  student: Student;
  assignments: HomeworkAssignment[];
  attempts: HomeworkAttempt[];
  onStartAssignment: (assignment: HomeworkAssignment) => void;
}

export const StudentHomeworkView: React.FC<StudentHomeworkViewProps> = ({
  student,
  assignments,
  attempts,
  onStartAssignment,
}) => {
  const [copiedAttemptId, setCopiedAttemptId] = useState<string | null>(null);
  const pending = useMemo(
    () => assignments.filter((a) => a.status === 'pending'),
    [assignments]
  );
  const completed = useMemo(
    () => assignments.filter((a) => a.status === 'completed'),
    [assignments]
  );
  const todayIso = new Date().toISOString().slice(0, 10);

  const handleCopySubmission = async (attempt: HomeworkAttempt) => {
    const url = buildHomeworkSubmissionUrl(student.name, attempt);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedAttemptId(attempt.id);
      window.setTimeout(() => setCopiedAttemptId(null), 2600);
    }
  };

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 border-b border-stone-200 pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
          Домашние задания
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Задания, которые назначил ваш преподаватель. Результаты сохраняются автоматически после
          завершения.
        </p>
      </div>

      {/* Pending Assignments */}
      <div className="mb-8">
        <h2 className="font-display text-lg font-bold text-stone-900 mb-3">
          Нужно выполнить ({pending.length})
        </h2>

        {pending.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Сейчас нет невыполненных домашних заданий. Отличная работа!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pending.map((hw) => {
              const modeMeta = getModeMeta(hw.mode);
              const isOverdue = hw.dueDate < todayIso;
              return (
                <div
                  key={hw.id}
                  className="rounded-2xl border-2 border-amber-200 bg-white p-5 flex flex-col justify-between gap-4 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-900">
                        {hw.format === 'trainer' ? (
                          <Monitor className="w-3.5 h-3.5" />
                        ) : (
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                        )}
                        {hw.format === 'trainer' ? 'Тренажёр' : 'Письменный бланк'}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 text-xs font-mono ${
                          isOverdue ? 'text-red-700 font-bold' : 'text-stone-500'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        до {hw.dueDate}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-bold text-stone-900">
                      {hw.title}
                    </h3>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-600 tabular-nums">
                      <span>Уровень: <strong>{modeMeta.shortTitle}</strong></span>
                      <span>·</span>
                      <span>Разрядность: <strong>{hw.digits}</strong></span>
                      <span>·</span>
                      <span>Рядов: <strong>{hw.rows}</strong></span>
                      <span>·</span>
                      <span>Примеров: <strong>{hw.exampleCount}</strong></span>
                      {hw.format === 'trainer' && (
                        <>
                          <span>·</span>
                          <span>Скорость: <strong>{hw.speed.toFixed(1)} с</strong></span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartAssignment(hw)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#F7B940] hover:bg-[#F3AA22] py-3 font-display text-sm font-bold text-stone-900 cursor-pointer min-h-[46px]"
                  >
                    <Play className="w-4 h-4 fill-stone-900" />
                    <span>Начать задание</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Completed Assignments */}
      <div>
        <h2 className="font-display text-lg font-bold text-stone-900 mb-3">
          Выполненные задания ({completed.length})
        </h2>

        {completed.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
            Выполненных домашних заданий пока нет.
          </div>
        ) : (
          <div className="space-y-3">
            {completed.map((hw) => {
              const attempt = attempts.find((a) => a.assignmentId === hw.id);
              const isCopied = attempt && copiedAttemptId === attempt.id;
              return (
                <div
                  key={hw.id}
                  className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-display font-bold text-stone-900">{hw.title}</span>
                    </div>
                    <div className="mt-1 text-xs text-stone-600 tabular-nums">
                      {getModeMeta(hw.mode).shortTitle} · {hw.exampleCount} прим.
                      {attempt && (
                        <>
                          {' '}
                          · Точность: <strong>{attempt.accuracyPct}%</strong> ({attempt.correctCount}/
                          {attempt.totalCount}) · Балл:{' '}
                          <strong>
                            {attempt.finalScore > 0
                              ? `+${attempt.finalScore}`
                              : attempt.finalScore}
                          </strong>
                        </>
                      )}
                    </div>
                  </div>

                  {attempt && (
                    <button
                      type="button"
                      onClick={() => handleCopySubmission(attempt)}
                      className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-stone-50 hover:bg-stone-100 px-3.5 py-2 text-xs font-semibold text-stone-800 cursor-pointer shrink-0 min-h-[40px]"
                    >
                      {isCopied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                      ) : (
                        <Send className="w-3.5 h-3.5 text-amber-700" />
                      )}
                      <span>
                        {isCopied ? 'Ссылка скопирована!' : 'Отправить результат учителю'}
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

/* =========================================================
 * 2. STUDENT RESULTS TAB («Мои результаты»)
 * ========================================================= */
interface StudentResultsViewProps {
  student: Student;
  attempts: HomeworkAttempt[];
  sessions: SessionRecord[];
}

export const StudentResultsView: React.FC<StudentResultsViewProps> = ({
  student,
  attempts,
  sessions,
}) => {
  const [expandedAttemptId, setExpandedAttemptId] = useState<string | null>(
    attempts[0]?.id ?? null
  );

  const stats = useMemo(() => {
    const hwTotal = attempts.reduce((acc, a) => acc + a.totalCount, 0);
    const hwCorrect = attempts.reduce((acc, a) => acc + a.correctCount, 0);
    const sesTotal = sessions.length;
    const sesCorrect = sessions.filter((s) => s.isCorrect).length;
    const total = hwTotal + sesTotal;
    const correct = hwCorrect + sesCorrect;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { total, correct, wrong: total - correct, accuracy };
  }, [attempts, sessions]);

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 border-b border-stone-200 pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
          Мои результаты · {student.name}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Ваша точность, баллы и история всех решённых примеров.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="mb-7 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">Всего примеров</div>
          <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
            {stats.total}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="text-xs font-medium text-emerald-800">Правильно</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-800 tabular-nums">
            {stats.correct}
          </div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">Точность</div>
          <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
            {stats.total > 0 ? `${stats.accuracy}%` : '—'}
          </div>
        </div>
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4">
          <div className="text-xs font-medium text-amber-900">Мои баллы</div>
          <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
            {student.points}
          </div>
        </div>
      </div>

      {/* Completed Homework Attempts */}
      <div className="mb-7 rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200">
          <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
            История домашних заданий ({attempts.length})
          </h2>
        </div>

        {attempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Решённых домашних заданий пока нет.
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {attempts.map((att) => {
              const isOpen = expandedAttemptId === att.id;
              return (
                <div key={att.id} className="p-4 sm:p-5">
                  <button
                    type="button"
                    onClick={() => setExpandedAttemptId(isOpen ? null : att.id)}
                    className="w-full flex flex-wrap items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <div className="font-semibold text-sm sm:text-base text-stone-900">
                        {getModeMeta(att.mode).shortTitle} ({att.format === 'trainer' ? 'Тренажёр' : 'Бланк'})
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-stone-500 tabular-nums">
                        <span>
                          {new Date(att.completedAt).toLocaleString('ru-RU', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {att.durationSec} сек
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs sm:text-sm tabular-nums">
                      <span className="text-emerald-700 font-bold">✓ {att.correctCount}</span>
                      <span className="text-red-700 font-bold">✗ {att.wrongCount}</span>
                      <span className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 font-bold text-stone-900">
                        {att.accuracyPct}%
                      </span>
                    </div>
                  </button>

                  {isOpen && (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-stone-200">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                            <th className="py-2 px-3">№</th>
                            <th className="py-2 px-3">Пример</th>
                            <th className="py-2 px-3 text-right">Мой ответ</th>
                            <th className="py-2 px-3 text-right">Верно</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {att.examples.map((ex) => (
                            <tr
                              key={ex.index}
                              className={ex.isCorrect ? 'bg-white' : 'bg-red-50/40'}
                            >
                              <td className="py-1.5 px-3 font-mono text-stone-500">{ex.index}.</td>
                              <td className="py-1.5 px-3 font-mono text-stone-900">
                                {ex.expressionLabel}
                              </td>
                              <td
                                className={`py-1.5 px-3 text-right font-mono font-bold ${
                                  ex.isCorrect ? 'text-emerald-700' : 'text-red-700'
                                }`}
                              >
                                {ex.userAnswer !== null ? ex.userAnswer : '—'}
                              </td>
                              <td className="py-1.5 px-3 text-right font-mono font-bold text-stone-900">
                                {ex.correctAnswer}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Free Training Session Log */}
      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200">
          <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
            Самостоятельные тренировки ({sessions.length})
          </h2>
        </div>
        {sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Тренировок в свободном режиме пока нет.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                  <th className="py-2.5 px-4">Дата</th>
                  <th className="py-2.5 px-4">Уровень</th>
                  <th className="py-2.5 px-4">Пример</th>
                  <th className="py-2.5 px-4 text-right">Ответ</th>
                  <th className="py-2.5 px-4">Итог</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sessions.slice(0, 30).map((ses) => (
                  <tr key={ses.id}>
                    <td className="py-2.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap">
                      {new Date(ses.timestamp).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-4 text-stone-800 whitespace-nowrap">
                      {getModeMeta(ses.mode).shortTitle}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-stone-800">
                      {ses.expressionLabel}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums">
                      <span className={ses.isCorrect ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                        {ses.userAnswer}
                      </span>
                      {!ses.isCorrect && (
                        <span className="text-stone-400 ml-1">/ {ses.correctAnswer}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      {ses.isCorrect ? (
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
        )}
      </div>
    </section>
  );
};

/* =========================================================
 * 3. STUDENT AWARDS TAB («Мои награды»)
 * ========================================================= */
interface StudentAwardsViewProps {
  student: Student;
  sessions: SessionRecord[];
  onOpenCertificate: (award: TrophyAwardPayload) => void;
}

export const StudentAwardsView: React.FC<StudentAwardsViewProps> = ({
  student,
  sessions,
  onOpenCertificate,
}) => {
  const [copied, setCopied] = useState(false);
  const progress = student.points % POINTS_PER_TROPHY;
  const remaining = POINTS_PER_TROPHY - progress;

  const awardPayload = useMemo(
    () => buildAwardPayloadFromHistory(student, sessions),
    [student, sessions]
  );

  const handleCopyAward = async () => {
    const url = buildAwardShareUrl(awardPayload);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <section className="mx-auto max-w-4xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-6 border-b border-stone-200 pb-5">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
          Мои награды и кубки
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          За каждый правильный ответ начисляется +1 балл, за ошибку снимается −2 балла. Каждые 100
          баллов приносят 1 золотой кубок.
        </p>
      </div>

      {/* Points Progress Card */}
      <div className="mb-7 rounded-2xl border border-amber-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div>
            <div className="text-xs font-medium text-stone-500">Текущий баланс баллов</div>
            <div className="font-display text-4xl font-extrabold text-stone-900 tabular-nums">
              {student.points}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs font-medium text-stone-500">Заработано кубков</div>
            <div className="inline-flex items-center gap-2 font-display text-4xl font-extrabold text-amber-600 tabular-nums">
              <Trophy className="w-8 h-8" />
              {student.trophies}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-mono text-stone-600 mb-1.5 tabular-nums">
          <span>Прогресс до следующего кубка: {progress} / 100</span>
          <span>Осталось {remaining} б.</span>
        </div>
        <div className="h-3 w-full rounded-full bg-stone-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Earned Trophy Showcase */}
      {student.trophies === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <BookOpenCheck className="w-10 h-10 text-amber-500 mx-auto mb-3" />
          <div className="font-display text-lg font-bold text-stone-900">
            Ваш первый кубок уже близко!
          </div>
          <p className="mt-1 text-sm text-stone-600">
            Решайте задания в тренажёре или бланках и наберите 100 баллов, чтобы получить первый
            торжественный кубок.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 via-white to-amber-50 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6">
          <img
            src={TROPHY_PHOTO_PATH}
            alt="Золотой кубок БҮРКІТ"
            className="w-44 h-44 sm:w-52 sm:h-52 object-cover rounded-2xl border-4 border-amber-300 shadow-md shrink-0"
          />
          <div className="flex-1 text-center md:text-left">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-700">
              <Trophy className="w-4 h-4" />
              Почётная награда · Кубков: {student.trophies}
            </div>
            <h2 className="mt-1 font-display text-2xl font-bold text-stone-900">
              {student.name}
            </h2>
            <p className="mt-1 text-sm text-stone-600">
              Поздравляем! Вы достигли порога в 100 баллов и получили золотой кубок. Поделитесь
              сертификатом с родителями или преподавателем.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
              <button
                type="button"
                onClick={handleCopyAward}
                className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2.5 text-xs sm:text-sm font-bold text-stone-900 cursor-pointer min-h-[42px]"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Ссылка скопирована!' : 'Скопировать ссылку'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenCertificate(awardPayload)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[42px]"
              >
                <span>Открыть сертификат</span>
              </button>

              <button
                type="button"
                onClick={playTrophyFanfare}
                className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2.5 text-xs font-semibold text-stone-700 cursor-pointer min-h-[42px]"
              >
                <Music className="w-4 h-4 text-amber-600" />
                <span>Фанфары</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
