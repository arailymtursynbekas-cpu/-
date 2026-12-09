import React, { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileJson,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Trophy,
  Upload,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { POINTS_PER_TROPHY, SessionRecord, Student, TrainerDatabase, TrainingMode } from '../types/trainer';
import { TRAINING_MODES, getModeMeta } from '../utils/mathEngine';
import { validateImportedDatabase } from '../data/database';
import { TrophyAwardPayload, buildAwardPayloadFromHistory } from '../utils/awardShare';

interface AnalyticsDashboardProps {
  db: TrainerDatabase;
  onSelectActiveStudent: (studentId: string) => void;
  onAddStudent: (payload: {
    name: string;
    group: string;
    age?: number;
    targetSpeedSec: number;
  }) => void;
  onRemoveStudent: (studentId: string) => void;
  onImportDatabase: (nextDb: TrainerDatabase) => void;
  onResetDatabase: () => void;
  onOpenCertificate: (award: TrophyAwardPayload) => void;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  db,
  onSelectActiveStudent,
  onAddStudent,
  onRemoveStudent,
  onImportDatabase,
  onResetDatabase,
  onOpenCertificate,
}) => {
  const [selectedStudentId, setSelectedStudentId] = useState<string>('all');
  const [selectedMode, setSelectedMode] = useState<TrainingMode | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [showJsonPanel, setShowJsonPanel] = useState<boolean>(false);
  const [dbFeedback, setDbFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  // New student form state
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('Средняя группа · Уровень 2');
  const [newAge, setNewAge] = useState('9');
  const [newTargetSpeed, setNewTargetSpeed] = useState('0.7');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const studentMap = useMemo(() => {
    const map = new Map<string, Student>();
    db.students.forEach((s) => map.set(s.id, s));
    return map;
  }, [db.students]);

  const filteredSessions = useMemo(() => {
    return db.sessions.filter((ses) => {
      if (selectedStudentId !== 'all' && ses.studentId !== selectedStudentId) return false;
      if (selectedMode !== 'all' && ses.mode !== selectedMode) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const stName = studentMap.get(ses.studentId)?.name.toLowerCase() ?? '';
        const modeTitle = getModeMeta(ses.mode).shortTitle.toLowerCase();
        if (
          !stName.includes(q) &&
          !modeTitle.includes(q) &&
          !ses.expressionLabel.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [db.sessions, selectedStudentId, selectedMode, searchQuery, studentMap]);

  const stats = useMemo(() => {
    const total = filteredSessions.length;
    const correct = filteredSessions.filter((s) => s.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    const seqSessions = filteredSessions.filter((s) => getModeMeta(s.mode).supportsSequence);
    const avgSpeed =
      seqSessions.length > 0
        ? seqSessions.reduce((acc, s) => acc + s.speed, 0) / seqSessions.length
        : 0;
    const bestSpeed =
      seqSessions.filter((s) => s.isCorrect).length > 0
        ? Math.min(...seqSessions.filter((s) => s.isCorrect).map((s) => s.speed))
        : null;

    const avgResponseSec =
      total > 0
        ? filteredSessions.reduce((acc, s) => acc + s.responseTimeMs, 0) / total / 1000
        : 0;

    return { total, correct, accuracy, avgSpeed, bestSpeed, avgResponseSec };
  }, [filteredSessions]);

  const modeBreakdown = useMemo(() => {
    return TRAINING_MODES.map((m) => {
      const list = filteredSessions.filter((s) => s.mode === m.id);
      const ok = list.filter((s) => s.isCorrect).length;
      const pct = list.length > 0 ? Math.round((ok / list.length) * 100) : 0;
      return {
        mode: m,
        count: list.length,
        correct: ok,
        accuracy: pct,
      };
    }).filter((item) => item.count > 0);
  }, [filteredSessions]);

  // Chronological sessions for SVG progress chart (up to last 16)
  const chartSessions = useMemo(() => {
    return [...filteredSessions].reverse().slice(-16);
  }, [filteredSessions]);

  const handleExportJson = () => {
    const jsonString = JSON.stringify(db, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `abacus-db-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDbFeedback({
      type: 'ok',
      text: `JSON-база выгружена (${db.students.length} уч., ${db.sessions.length} зан.).`,
    });
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '');
        const validated = validateImportedDatabase(text);
        onImportDatabase(validated);
        setDbFeedback({
          type: 'ok',
          text: `База загружена: ${validated.students.length} учеников и ${validated.sessions.length} занятий.`,
        });
      } catch (err) {
        setDbFeedback({
          type: 'err',
          text: err instanceof Error ? err.message : 'Не удалось прочитать JSON-файл.',
        });
      } finally {
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onAddStudent({
      name: newName,
      group: newGroup,
      age: newAge ? Number(newAge) : undefined,
      targetSpeedSec: Number(newTargetSpeed) || 0.8,
    });
    setNewName('');
    setShowAddForm(false);
    setDbFeedback({ type: 'ok', text: `Ученик «${newName.trim()}» добавлен в JSON-базу.` });
  };

  const jsonByteSize = useMemo(() => new Blob([JSON.stringify(db)]).size, [db]);

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Page Header */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
            Статистика учеников и аналитика преподавателя
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Все результаты сохраняются в лёгкую локальную JSON-базу, совместимую со статическим
            хостингом Netlify без отдельного сервера.
          </p>
        </div>

        {/* JSON Database Toolbar */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <Download className="w-4 h-4 text-amber-600" />
            <span>Скачать JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <Upload className="w-4 h-4 text-stone-600" />
            <span>Импорт JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => setShowJsonPanel((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3.5 py-2 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer whitespace-nowrap min-h-[40px]"
          >
            <FileJson className="w-4 h-4 text-stone-600" />
            <span>JSON-база и Netlify</span>
            {showJsonPanel ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>
      </div>

      {dbFeedback && (
        <div
          className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${
            dbFeedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-red-200 bg-red-50 text-red-900'
          }`}
        >
          <span>{dbFeedback.text}</span>
          <button
            type="button"
            onClick={() => setDbFeedback(null)}
            className="text-xs underline cursor-pointer"
          >
            Скрыть
          </button>
        </div>
      )}

      {/* Collapsible JSON Structure & Netlify Info Drawer */}
      {showJsonPanel && (
        <div className="mb-7 rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-base font-bold text-stone-900">
                Лёгкая JSON-база и публикация на Netlify
              </h2>
              <p className="text-sm text-stone-600 leading-relaxed">
                База хранится в формате JSON (<span className="font-mono text-xs">{(jsonByteSize / 1024).toFixed(1)} КБ</span>,{' '}
                {db.students.length} учеников, {db.sessions.length} записей). Для переноса между
                компьютерами преподавателей используйте «Скачать JSON» и «Импорт JSON».
              </p>
              <div className="pt-1 text-xs text-stone-600 space-y-1">
                <div>1. Выполните сборку проекта: <code className="font-mono bg-stone-100 px-1.5 py-0.5 rounded">npm run build</code></div>
                <div>2. Загрузите папку <code className="font-mono bg-stone-100 px-1.5 py-0.5 rounded">dist</code> в Netlify Drop (бесплатный тариф) или подключите репозиторий — файл <code className="font-mono bg-stone-100 px-1.5 py-0.5 rounded">netlify.toml</code> уже настроен.</div>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDatabase();
                    setDbFeedback({ type: 'ok', text: 'База сброшена к исходным учебным данным.' });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:text-red-900 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Сбросить к демонстрационной базе</span>
                </button>
              </div>
            </div>

            <pre className="w-full md:w-[440px] max-h-52 overflow-auto rounded-lg border border-stone-200 bg-stone-50 p-3 font-mono text-[11px] text-stone-700 leading-relaxed">
              {JSON.stringify(
                {
                  version: db.version,
                  updatedAt: db.updatedAt,
                  activeStudentId: db.activeStudentId,
                  studentsCount: db.students.length,
                  sessionsCount: db.sessions.length,
                  latestSession: db.sessions[0] ?? null,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      )}

      {/* Student Roster Bar */}
      <div className="mb-7 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-base font-bold text-stone-900">
            Ученики ({db.students.length})
          </h2>
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-3.5 py-2 text-xs font-bold text-stone-900 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Добавить ученика</span>
          </button>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleCreateStudent}
            className="mb-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 rounded-lg border border-stone-200 bg-stone-50 p-4"
          >
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Имя и фамилия"
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500"
            />
            <input
              type="text"
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value)}
              placeholder="Группа / уровень"
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500"
            />
            <input
              type="number"
              min={4}
              max={99}
              value={newAge}
              onChange={(e) => setNewAge(e.target.value)}
              placeholder="Возраст"
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500 tabular-nums"
            />
            <input
              type="number"
              step="0.1"
              min={0.1}
              max={4.5}
              value={newTargetSpeed}
              onChange={(e) => setNewTargetSpeed(e.target.value)}
              placeholder="Цель (сек)"
              className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none focus:border-amber-500 tabular-nums"
            />
            <button
              type="submit"
              className="rounded-md bg-stone-900 hover:bg-stone-800 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
            >
              Сохранить
            </button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {db.students.map((stu) => {
            const stuSessions = db.sessions.filter((s) => s.studentId === stu.id);
            const stuCorrect = stuSessions.filter((s) => s.isCorrect).length;
            const stuAcc =
              stuSessions.length > 0 ? Math.round((stuCorrect / stuSessions.length) * 100) : null;
            const isActive = db.activeStudentId === stu.id;
            const isFiltered = selectedStudentId === stu.id;

            return (
              <div
                key={stu.id}
                className={`flex flex-col justify-between rounded-lg border p-3.5 transition-colors ${
                  isFiltered
                    ? 'border-amber-500 bg-amber-50/40'
                    : 'border-stone-200 bg-white hover:border-stone-300'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedStudentId(isFiltered ? 'all' : stu.id)
                      }
                      className="text-left font-semibold text-sm text-stone-900 hover:text-amber-700 cursor-pointer"
                    >
                      {stu.name}
                    </button>
                    {db.students.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onRemoveStudent(stu.id)}
                        title="Удалить ученика"
                        aria-label={`Удалить ${stu.name}`}
                        className="text-stone-400 hover:text-red-700 cursor-pointer p-0.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500 truncate">{stu.group}</div>
                  <div className="mt-2 flex items-center gap-2 text-xs text-stone-600 tabular-nums">
                    <span>Занятий: {stuSessions.length}</span>
                    <span aria-hidden="true">·</span>
                    <span>Точность: {stuAcc !== null ? `${stuAcc}%` : '—'}</span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs font-mono tabular-nums">
                    <span className="text-stone-700">
                      Баллы: {stu.points} ({stu.points % POINTS_PER_TROPHY}/{POINTS_PER_TROPHY})
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                      <Trophy className="w-3.5 h-3.5 text-amber-600" />
                      {stu.trophies}
                    </span>
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2 text-xs">
                  <span className="text-stone-500 tabular-nums">
                    Цель: {stu.targetSpeedSec.toFixed(1)} с
                  </span>
                  <div className="flex items-center gap-2">
                    {stu.trophies > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCertificate(buildAwardPayloadFromHistory(stu, stuSessions))
                        }
                        className="font-medium text-amber-700 hover:text-amber-900 underline underline-offset-2 cursor-pointer"
                      >
                        Кубок
                      </button>
                    )}
                    {isActive ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <UserCheck className="w-3.5 h-3.5" />
                        Тренируется
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSelectActiveStudent(stu.id)}
                        className="font-medium text-amber-700 hover:text-amber-900 underline underline-offset-2 cursor-pointer"
                      >
                        Выбрать
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Filters Row */}
      <div className="mb-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
            aria-label="Фильтр по ученику"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500 min-h-[40px]"
          >
            <option value="all">Все ученики</option>
            {db.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={selectedMode}
            onChange={(e) => setSelectedMode(e.target.value as TrainingMode | 'all')}
            aria-label="Фильтр по режиму"
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500 min-h-[40px]"
          >
            <option value="all">Все режимы</option>
            {TRAINING_MODES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.shortTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по ученику или примеру..."
            className="w-full sm:w-64 rounded-lg border border-stone-300 bg-white pl-9 pr-3 py-2 text-sm text-stone-800 outline-none focus:border-amber-500 min-h-[40px]"
          />
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="mb-7 grid grid-cols-2 lg:grid-cols-4 gap-px bg-stone-200 rounded-xl overflow-hidden border border-stone-200">
        <div className="bg-white p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500">Выполнено примеров</div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            {stats.total}
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            Верно решено: {stats.correct}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500">Точность вычислений</div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            {stats.total > 0 ? `${stats.accuracy}%` : '—'}
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            Ошибок: {stats.total - stats.correct}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500">Средний темп показа</div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            {stats.avgSpeed > 0 ? `${stats.avgSpeed.toFixed(2)} с` : '—'}
          </div>
          <div className="mt-1 text-xs text-stone-500 tabular-nums">
            Рекорд (верно): {stats.bestSpeed !== null ? `${stats.bestSpeed.toFixed(1)} с` : '—'}
          </div>
        </div>

        <div className="bg-white p-4 sm:p-5">
          <div className="text-xs font-medium text-stone-500">Время на ввод ответа</div>
          <div className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-stone-900 tabular-nums">
            {stats.avgResponseSec > 0 ? `${stats.avgResponseSec.toFixed(1)} с` : '—'}
          </div>
          <div className="mt-1 text-xs text-stone-500">После окончания показа</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="mb-7 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SVG Speed & Outcome Progression */}
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-stone-900">
                Динамика темпа и результатов
              </h2>
              <p className="text-xs text-stone-500">
                Интервал показа (сек) по последним {chartSessions.length} занятиям
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-stone-600">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-emerald-600" /> Верно
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-xs bg-red-600" /> Ошибка
              </span>
            </div>
          </div>

          {chartSessions.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-stone-400">
              Нет данных для выбранного фильтра
            </div>
          ) : (
            <div className="relative">
              <svg
                viewBox="0 0 520 190"
                className="w-full h-48 overflow-visible"
                role="img"
                aria-label="График темпа и точности занятий"
              >
                {/* Horizontal reference grid */}
                {[0, 0.5, 1.0, 1.5, 2.0].map((val) => {
                  const y = 155 - (Math.min(val, 2.2) / 2.2) * 125;
                  return (
                    <g key={val}>
                      <line
                        x1="36"
                        y1={y}
                        x2="510"
                        y2={y}
                        stroke="#E7E5E4"
                        strokeDasharray="3 3"
                      />
                      <text
                        x="28"
                        y={y + 3}
                        textAnchor="end"
                        className="fill-stone-400 font-mono text-[10px]"
                      >
                        {val.toFixed(1)}
                      </text>
                    </g>
                  );
                })}

                {chartSessions.map((ses: SessionRecord, idx: number) => {
                  const slotWidth = 466 / Math.max(chartSessions.length, 1);
                  const barW = Math.min(22, Math.max(8, slotWidth * 0.58));
                  const x = 42 + idx * slotWidth + (slotWidth - barW) / 2;
                  const clampedSpeed = Math.min(ses.speed, 2.2);
                  const barH = Math.max(8, (clampedSpeed / 2.2) * 125);
                  const y = 155 - barH;
                  const isHovered = hoveredPointIdx === idx;

                  return (
                    <g
                      key={ses.id}
                      onMouseEnter={() => setHoveredPointIdx(idx)}
                      onMouseLeave={() => setHoveredPointIdx(null)}
                      className="cursor-pointer"
                    >
                      <rect
                        x={x}
                        y={y}
                        width={barW}
                        height={barH}
                        rx="3"
                        fill={ses.isCorrect ? '#16A34A' : '#DC2626'}
                        opacity={isHovered ? 1 : 0.82}
                      />
                      <text
                        x={x + barW / 2}
                        y="172"
                        textAnchor="middle"
                        className="fill-stone-500 font-mono text-[9px]"
                      >
                        #{idx + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {hoveredPointIdx !== null && chartSessions[hoveredPointIdx] && (
                <div className="mt-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-700 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                  <span>
                    <strong>{studentMap.get(chartSessions[hoveredPointIdx].studentId)?.name}</strong>{' '}
                    · {getModeMeta(chartSessions[hoveredPointIdx].mode).shortTitle}
                  </span>
                  <span>
                    Темп: {chartSessions[hoveredPointIdx].speed.toFixed(1)} с · Ответ:{' '}
                    {chartSessions[hoveredPointIdx].userAnswer} (прав.{' '}
                    {chartSessions[hoveredPointIdx].correctAnswer})
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mode Mastery Breakdown */}
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="font-display text-base font-bold text-stone-900 mb-1">
            Успеваемость по режимам
          </h2>
          <p className="text-xs text-stone-500 mb-4">
            Доля правильных ответов по каждой методике счёта
          </p>

          {modeBreakdown.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-sm text-stone-400">
              Решите хотя бы один пример для построения отчёта
            </div>
          ) : (
            <div className="space-y-3">
              {modeBreakdown.map((item) => (
                <div key={item.mode.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-stone-800">{item.mode.shortTitle}</span>
                    <span className="font-mono text-stone-600 tabular-nums">
                      {item.accuracy}% ({item.correct}/{item.count})
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        item.accuracy >= 80
                          ? 'bg-emerald-600'
                          : item.accuracy >= 50
                            ? 'bg-amber-500'
                            : 'bg-red-600'
                      }`}
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Session History Table */}
      <div className="rounded-xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-stone-900">
            Журнал занятий ({filteredSessions.length})
          </h2>
          <span className="text-xs text-stone-500">Последние записи сверху</span>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            По заданным фильтрам записей не найдено.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 font-medium">
                  <th className="py-3 px-4 whitespace-nowrap">Дата</th>
                  <th className="py-3 px-4 whitespace-nowrap">Ученик</th>
                  <th className="py-3 px-4 whitespace-nowrap">Режим</th>
                  <th className="py-3 px-4 whitespace-nowrap">Параметры</th>
                  <th className="py-3 px-4">Пример</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Ответ</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Время</th>
                  <th className="py-3 px-4 whitespace-nowrap">Итог</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredSessions.slice(0, 50).map((ses) => {
                  const stu = studentMap.get(ses.studentId);
                  const dateLabel = new Date(ses.timestamp).toLocaleString('ru-RU', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  });
                  return (
                    <tr key={ses.id} className="hover:bg-stone-50/70 transition-colors">
                      <td className="py-2.5 px-4 font-mono text-xs text-stone-500 whitespace-nowrap tabular-nums">
                        {dateLabel}
                      </td>
                      <td className="py-2.5 px-4 font-medium text-stone-900 whitespace-nowrap">
                        {stu?.name ?? 'Удалённый ученик'}
                      </td>
                      <td className="py-2.5 px-4 text-stone-700 whitespace-nowrap">
                        {getModeMeta(ses.mode).shortTitle}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-stone-600 whitespace-nowrap tabular-nums">
                        {ses.digits}р · {ses.speed.toFixed(1)}с · {ses.rows}ряд
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-stone-700 max-w-[240px] truncate tabular-nums" title={ses.expressionLabel}>
                        {ses.expressionLabel}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                        <span className={ses.isCorrect ? 'text-stone-900 font-semibold' : 'text-red-700 font-semibold'}>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
