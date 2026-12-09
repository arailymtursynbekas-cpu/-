import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Trash2,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  HomeworkAssignment,
  HomeworkAttempt,
  POINTS_PER_TROPHY,
  SessionRecord,
  Student,
  Teacher,
} from '../types/trainer';
import { getModeMeta } from '../utils/mathEngine';
import { copyTextToClipboard } from '../utils/awardShare';
import { buildStudentPortalUrl } from '../utils/portalShare';

interface TeacherStudentDetailViewProps {
  teacher: Teacher;
  student: Student;
  assignments: HomeworkAssignment[];
  attempts: HomeworkAttempt[];
  sessions: SessionRecord[];
  onBack: () => void;
  onOpenAssignModal: (studentId: string) => void;
  onDeleteAssignment: (assignmentId: string) => void;
}

function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m === 0) return `${s} сек`;
  return `${m} мин ${s} сек`;
}

export const TeacherStudentDetailView: React.FC<TeacherStudentDetailViewProps> = ({
  teacher,
  student,
  assignments,
  attempts,
  sessions,
  onBack,
  onOpenAssignModal,
  onDeleteAssignment,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [selectedAttemptId, setSelectedAttemptId] = useState<string | null>(
    attempts[0]?.id ?? null
  );
  const [exampleFilter, setExampleFilter] = useState<'all' | 'errors'>('all');

  const pendingAssignments = useMemo(
    () => assignments.filter((a) => a.status === 'pending'),
    [assignments]
  );
  const completedAssignments = useMemo(
    () => assignments.filter((a) => a.status === 'completed'),
    [assignments]
  );

  const summary = useMemo(() => {
    const attemptTotal = attempts.reduce((acc, a) => acc + a.totalCount, 0);
    const attemptCorrect = attempts.reduce((acc, a) => acc + a.correctCount, 0);
    const attemptWrong = attempts.reduce((acc, a) => acc + a.wrongCount, 0);

    const sesTotal = sessions.length;
    const sesCorrect = sessions.filter((s) => s.isCorrect).length;
    const sesWrong = sesTotal - sesCorrect;

    const totalSolved = attemptTotal + sesTotal;
    const totalCorrect = attemptCorrect + sesCorrect;
    const totalWrong = attemptWrong + sesWrong;
    const accuracyPct = totalSolved > 0 ? Math.round((totalCorrect / totalSolved) * 100) : 0;

    return {
      totalSolved,
      totalCorrect,
      totalWrong,
      accuracyPct,
    };
  }, [attempts, sessions]);

  // Chronological accuracy trend from completed homework attempts
  const chartPoints = useMemo(() => {
    return [...attempts]
      .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime())
      .slice(-12);
  }, [attempts]);

  const selectedAttempt = useMemo(
    () => attempts.find((a) => a.id === selectedAttemptId) ?? attempts[0] ?? null,
    [attempts, selectedAttemptId]
  );

  const visibleExamples = useMemo(() => {
    if (!selectedAttempt) return [];
    if (exampleFilter === 'errors') {
      return selectedAttempt.examples.filter((ex) => !ex.isCorrect);
    }
    return selectedAttempt.examples;
  }, [selectedAttempt, exampleFilter]);

  const handleCopyPortalLink = async () => {
    const url = buildStudentPortalUrl(student, teacher.name, assignments);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Top Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ко всем ученикам</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
            {student.name}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-xs sm:text-sm text-stone-600">
            <span>
              Логин: <strong className="font-mono text-stone-900">{student.login}</strong>
            </span>
            <span>·</span>
            <span>{student.group}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyPortalLink}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2.5 text-xs sm:text-sm font-bold text-stone-900 cursor-pointer min-h-[42px]"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Ссылка скопирована!' : 'Скопировать ссылку'}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenAssignModal(student.id)}
            className="inline-flex items-center gap-2 rounded-lg bg-stone-900 hover:bg-stone-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[42px]"
          >
            <BookOpenCheck className="w-4 h-4 text-amber-400" />
            <span>Назначить задание</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="mb-7 grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">Выполнено / Ждёт</div>
          <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
            {completedAssignments.length} / {pendingAssignments.length}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="text-xs text-stone-500">Точность ответов</div>
          <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
            {summary.totalSolved > 0 ? `${summary.accuracyPct}%` : '—'}
          </div>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
          <div className="text-xs font-medium text-emerald-800">Правильно</div>
          <div className="mt-1 font-display text-2xl font-bold text-emerald-800 tabular-nums">
            {summary.totalCorrect}
          </div>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/60 p-4">
          <div className="text-xs font-medium text-red-800">Ошибок</div>
          <div className="mt-1 font-display text-2xl font-bold text-red-800 tabular-nums">
            {summary.totalWrong}
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 rounded-xl border border-amber-300 bg-amber-50 p-4">
          <div className="text-xs font-medium text-amber-900">Баллы и кубки</div>
          <div className="mt-1 flex items-center justify-between">
            <span className="font-display text-2xl font-bold text-stone-900 tabular-nums">
              {student.points}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-sm font-bold text-amber-800">
              <Trophy className="w-4 h-4 text-amber-600" />
              {student.trophies}
            </span>
          </div>
          <div className="text-[11px] text-amber-800 tabular-nums">
            {student.points % POINTS_PER_TROPHY} / {POINTS_PER_TROPHY} до кубка
          </div>
        </div>
      </div>

      {/* Pending & Progress Chart Grid */}
      <div className="mb-7 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Assignments */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900 mb-3">
            Невыполненные задания ({pendingAssignments.length})
          </h2>
          {pendingAssignments.length === 0 ? (
            <div className="py-8 text-center text-sm text-stone-400">
              Все назначенные задания выполнены.
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingAssignments.map((hw) => {
                const isOverdue = hw.dueDate < todayIso;
                return (
                  <div
                    key={hw.id}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3.5 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="font-semibold text-sm text-stone-900">{hw.title}</div>
                      <div className="mt-1 text-xs text-stone-600 tabular-nums">
                        {hw.format === 'trainer' ? 'Тренажёр' : 'Письменный бланк'} ·{' '}
                        {getModeMeta(hw.mode).shortTitle} · {hw.digits} разр. · {hw.rows} ряд. ·{' '}
                        {hw.exampleCount} прим.
                        {hw.format === 'trainer' ? ` · ${hw.speed.toFixed(1)}с` : ''}
                      </div>
                      <div
                        className={`mt-1 text-xs font-mono ${
                          isOverdue ? 'text-red-700 font-semibold' : 'text-stone-500'
                        }`}
                      >
                        Срок: {hw.dueDate} {isOverdue ? '(просрочено)' : ''}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteAssignment(hw.id)}
                      title="Удалить задание"
                      className="p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Accuracy Dynamics Chart */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900 mb-1">
            Динамика успеваемости по заданиям
          </h2>
          <p className="text-xs text-stone-500 mb-4">
            Процент правильных ответов по последним {chartPoints.length} выполненным работам
          </p>
          {chartPoints.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-sm text-stone-400">
              После выполнения заданий здесь появится график прогресса.
            </div>
          ) : (
            <svg viewBox="0 0 480 175" className="w-full h-44 overflow-visible">
              {[0, 25, 50, 75, 100].map((pct) => {
                const y = 140 - (pct / 100) * 115;
                return (
                  <g key={pct}>
                    <line x1="36" y1={y} x2="470" y2={y} stroke="#E7E5E4" strokeDasharray="3 3" />
                    <text
                      x="28"
                      y={y + 3}
                      textAnchor="end"
                      className="fill-stone-400 font-mono text-[10px]"
                    >
                      {pct}%
                    </text>
                  </g>
                );
              })}

              {chartPoints.map((pt, idx) => {
                const slot = 428 / Math.max(chartPoints.length, 1);
                const barW = Math.min(28, Math.max(12, slot * 0.56));
                const x = 42 + idx * slot + (slot - barW) / 2;
                const barH = Math.max(6, (pt.accuracyPct / 100) * 115);
                const y = 140 - barH;
                return (
                  <g
                    key={pt.id}
                    onClick={() => setSelectedAttemptId(pt.id)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx="4"
                      fill={
                        pt.accuracyPct >= 80
                          ? '#16A34A'
                          : pt.accuracyPct >= 50
                            ? '#F59E0B'
                            : '#DC2626'
                      }
                      opacity={selectedAttempt?.id === pt.id ? 1 : 0.78}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 5}
                      textAnchor="middle"
                      className="fill-stone-700 font-mono text-[10px] font-bold"
                    >
                      {pt.accuracyPct}%
                    </text>
                    <text
                      x={x + barW / 2}
                      y="158"
                      textAnchor="middle"
                      className="fill-stone-500 font-mono text-[9px]"
                    >
                      #{idx + 1}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}
        </div>
      </div>

      {/* Completed Homework List + Detailed Example Breakdown */}
      <div className="mb-7 rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
            Выполненные задания и разбор ошибок ({attempts.length})
          </h2>
          {selectedAttempt && (
            <div className="flex items-center gap-1.5 rounded-lg bg-stone-100 p-1 text-xs">
              <button
                type="button"
                onClick={() => setExampleFilter('all')}
                className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                  exampleFilter === 'all' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-600'
                }`}
              >
                Все примеры ({selectedAttempt.examples.length})
              </button>
              <button
                type="button"
                onClick={() => setExampleFilter('errors')}
                className={`px-3 py-1 rounded font-semibold cursor-pointer ${
                  exampleFilter === 'errors'
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-stone-600'
                }`}
              >
                Только ошибки ({selectedAttempt.examples.filter((e) => !e.isCorrect).length})
              </button>
            </div>
          )}
        </div>

        {attempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Ученик ещё не завершил ни одного назначенного задания.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Attempt Selector Sidebar */}
            <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-stone-200 divide-y divide-stone-100 max-h-[460px] overflow-y-auto">
              {attempts.map((att) => {
                const hw = assignments.find((a) => a.id === att.assignmentId);
                const active = selectedAttempt?.id === att.id;
                const dateStr = new Date(att.completedAt).toLocaleString('ru-RU', {
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => setSelectedAttemptId(att.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      active ? 'bg-amber-50/80' : 'hover:bg-stone-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm text-stone-900">
                        {hw?.title ?? getModeMeta(att.mode).shortTitle}
                      </div>
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded tabular-nums ${
                          att.accuracyPct >= 80
                            ? 'bg-emerald-100 text-emerald-800'
                            : att.accuracyPct >= 50
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {att.accuracyPct}%
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-stone-500">
                      {att.format === 'trainer' ? 'Тренажёр' : 'Бланк'} · {dateStr}
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs font-mono text-stone-700 tabular-nums">
                      <span className="text-emerald-700">✓ {att.correctCount}</span>
                      <span className="text-red-700">✗ {att.wrongCount}</span>
                      <span className="inline-flex items-center gap-1 text-stone-600">
                        <Clock className="w-3 h-3" />
                        {formatDuration(att.durationSec)}
                      </span>
                      <span className="font-bold">
                        Балл: {att.finalScore > 0 ? `+${att.finalScore}` : att.finalScore}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Attempt Full Breakdown */}
            <div className="lg:col-span-8 p-5">
              {selectedAttempt && (
                <>
                  <div className="mb-4 grid grid-cols-2 sm:grid-cols-5 gap-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-center">
                    <div>
                      <div className="text-[11px] text-stone-500">Точность</div>
                      <div className="font-display text-lg font-bold text-stone-900 tabular-nums">
                        {selectedAttempt.accuracyPct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-emerald-700">Верно</div>
                      <div className="font-display text-lg font-bold text-emerald-700 tabular-nums">
                        {selectedAttempt.correctCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-red-700">Ошибок</div>
                      <div className="font-display text-lg font-bold text-red-700 tabular-nums">
                        {selectedAttempt.wrongCount}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-stone-600">Время</div>
                      <div className="font-display text-base font-bold text-stone-900 tabular-nums">
                        {formatDuration(selectedAttempt.durationSec)}
                      </div>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <div className="text-[11px] text-amber-800">Итоговый балл</div>
                      <div className="font-display text-lg font-bold text-stone-900 tabular-nums">
                        {selectedAttempt.finalScore > 0
                          ? `+${selectedAttempt.finalScore}`
                          : selectedAttempt.finalScore}
                      </div>
                    </div>
                  </div>

                  {visibleExamples.length === 0 ? (
                    <div className="py-8 text-center text-sm text-emerald-700 font-medium">
                      Ошибок нет — все примеры решены правильно!
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                            <th className="py-2.5 px-3">№</th>
                            <th className="py-2.5 px-3">Пример</th>
                            <th className="py-2.5 px-3 text-right">Ответ ученика</th>
                            <th className="py-2.5 px-3 text-right">Правильный</th>
                            <th className="py-2.5 px-3">Статус</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-100">
                          {visibleExamples.map((ex) => (
                            <tr
                              key={ex.index}
                              className={ex.isCorrect ? 'bg-white' : 'bg-red-50/40'}
                            >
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
                                {ex.userAnswer !== null ? ex.userAnswer : 'пропуск'}
                              </td>
                              <td className="py-2 px-3 text-right font-mono font-bold text-stone-900 tabular-nums">
                                {ex.correctAnswer}
                              </td>
                              <td className="py-2 px-3 whitespace-nowrap">
                                {ex.isCorrect ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Верно
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                                    <XCircle className="w-3.5 h-3.5" />
                                    Ошибка
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Free Training Session History */}
      <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-stone-900">
            История тренировок в тренажёре ({sessions.length})
          </h2>
        </div>

        {sessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-400">
            Самостоятельных тренировок пока нет.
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
                  <th className="py-2.5 px-4 text-right">Время</th>
                  <th className="py-2.5 px-4">Итог</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {sessions.slice(0, 40).map((ses) => (
                  <tr key={ses.id}>
                    <td className="py-2.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap tabular-nums">
                      {new Date(ses.timestamp).toLocaleString('ru-RU', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td className="py-2.5 px-4 text-stone-800 whitespace-nowrap">
                      {getModeMeta(ses.mode).shortTitle} ({ses.digits}р · {ses.speed.toFixed(1)}с)
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-stone-800">
                      {ses.expressionLabel}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                      <span className={ses.isCorrect ? 'text-emerald-700 font-bold' : 'text-red-700 font-bold'}>
                        {ses.userAnswer}
                      </span>
                      {!ses.isCorrect && (
                        <span className="text-stone-400 ml-1">/ {ses.correctAnswer}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-xs text-stone-600 tabular-nums whitespace-nowrap">
                      {(ses.responseTimeMs / 1000).toFixed(1)} с
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {ses.isCorrect ? (
                        <span className="text-xs font-semibold text-emerald-700">Верно</span>
                      ) : (
                        <span className="text-xs font-semibold text-red-700">Ошибка</span>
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
