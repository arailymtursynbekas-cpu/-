import React, { useState } from 'react';
import {
  BarChart3,
  BookOpenCheck,
  Check,
  ClipboardPlus,
  Copy,
  KeyRound,
  Link2,
  Plus,
  Trash2,
  Trophy,
  UserPlus,
} from 'lucide-react';
import {
  HomeworkAssignment,
  HomeworkAttempt,
  POINTS_PER_TROPHY,
  SessionRecord,
  Student,
  Teacher,
} from '../types/trainer';
import { copyTextToClipboard } from '../utils/awardShare';
import { buildStudentPortalUrl } from '../utils/portalShare';

interface TeacherStudentsViewProps {
  teacher: Teacher;
  students: Student[];
  assignments: HomeworkAssignment[];
  attempts: HomeworkAttempt[];
  sessions: SessionRecord[];
  onAddStudent: (payload: {
    name: string;
    login: string;
    password: string;
    group?: string;
  }) => Promise<Student>;
  onUpdateStudentPassword: (
    studentId: string,
    newPassword: string,
    newLogin?: string
  ) => Promise<void>;
  onRemoveStudent: (studentId: string) => void;
  onOpenAssignModal: (studentId: string) => void;
  onSelectStudentDetail: (studentId: string) => void;
  onImportHomeworkLink: (rawLink: string) => { ok: boolean; message: string };
}

export const TeacherStudentsView: React.FC<TeacherStudentsViewProps> = ({
  teacher,
  students,
  assignments,
  attempts,
  sessions,
  onAddStudent,
  onUpdateStudentPassword,
  onRemoveStudent,
  onOpenAssignModal,
  onSelectStudentDetail,
  onImportHomeworkLink,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [group, setGroup] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [createdNotice, setCreatedNotice] = useState<{
    student: Student;
    plainPassword: string;
    url: string;
  } | null>(null);

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingPwdStudentId, setEditingPwdStudentId] = useState<string | null>(null);
  const [newPwdValue, setNewPwdValue] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [syncLinkInput, setSyncLinkInput] = useState('');
  const [syncFeedback, setSyncFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const created = await onAddStudent({ name, login, password, group });
      const url = buildStudentPortalUrl(created, teacher.name, []);
      setCreatedNotice({ student: created, plainPassword: password, url });
      setName('');
      setLogin('');
      setPassword('');
      setGroup('');
      setShowAddForm(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Не удалось добавить ученика.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyStudentLink = async (stu: Student) => {
    const stuAssignments = assignments.filter((a) => a.studentId === stu.id);
    const url = buildStudentPortalUrl(stu, teacher.name, stuAssignments);
    const ok = await copyTextToClipboard(url);
    if (ok) {
      setCopiedId(stu.id);
      window.setTimeout(() => setCopiedId(null), 2600);
    }
  };

  const handleSavePassword = async (e: React.FormEvent, stuId: string) => {
    e.preventDefault();
    setPwdError(null);
    try {
      await onUpdateStudentPassword(stuId, newPwdValue);
      setEditingPwdStudentId(null);
      setNewPwdValue('');
    } catch (err) {
      setPwdError(err instanceof Error ? err.message : 'Ошибка обновления пароля.');
    }
  };

  const handleApplySubmissionLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!syncLinkInput.trim()) return;
    const res = onImportHomeworkLink(syncLinkInput);
    setSyncFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setSyncLinkInput('');
  };

  return (
    <section className="mx-auto max-w-6xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Личный кабинет преподавателя · {teacher.name}
          </div>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-stone-900">
            Мои ученики ({students.length})
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Добавляйте учеников, отправляйте им индивидуальную ссылку для входа, назначайте
            задания и контролируйте результаты.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowAddForm((v) => !v);
            setFormError(null);
          }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-5 py-2.5 font-display text-sm font-bold text-stone-900 shadow-xs cursor-pointer shrink-0 min-h-[44px]"
        >
          <UserPlus className="w-4 h-4" />
          <span>Добавить ученика</span>
        </button>
      </div>

      {/* Add Student Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreate}
          className="mb-7 rounded-2xl border border-amber-300 bg-white p-5 sm:p-6 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
              Новый ученик
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-xs text-stone-500 hover:text-stone-900 underline cursor-pointer"
            >
              Свернуть
            </button>
          </div>

          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs sm:text-sm text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Имя и фамилия ученика *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Например: Алихан Сериков"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Логин *
              </label>
              <input
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder="Например: alikhan1"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Пароль *
              </label>
              <input
                type="text"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 3 символа"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 font-mono text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Группа (необязательно)
              </label>
              <input
                type="text"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
                placeholder="Например: Уровень 1"
                className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[42px]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-stone-900 hover:bg-stone-800 px-5 py-2.5 text-sm font-bold text-white cursor-pointer disabled:opacity-60 min-h-[44px]"
            >
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Создать ученика и ссылку</span>
            </button>
          </div>
        </form>
      )}

      {/* Newly Created Student Credentials & Link Banner */}
      {createdNotice && (
        <div className="mb-7 rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-display text-base font-bold text-emerald-950">
              Ученик «{createdNotice.student.name}» добавлен!
            </div>
            <button
              type="button"
              onClick={() => setCreatedNotice(null)}
              className="text-xs text-emerald-800 underline cursor-pointer"
            >
              Закрыть
            </button>
          </div>
          <div className="text-xs sm:text-sm text-emerald-900 flex flex-wrap gap-x-5 gap-y-1">
            <span>
              Логин: <strong className="font-mono">{createdNotice.student.login}</strong>
            </span>
            <span>
              Пароль: <strong className="font-mono">{createdNotice.plainPassword}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopyStudentLink(createdNotice.student)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[40px]"
            >
              {copiedId === createdNotice.student.id ? (
                <Check className="w-4 h-4" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
              <span>
                {copiedId === createdNotice.student.id
                  ? 'Ссылка скопирована!'
                  : 'Скопировать ссылку для ученика'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenAssignModal(createdNotice.student.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400 bg-white hover:bg-emerald-50 px-4 py-2 text-xs sm:text-sm font-semibold text-emerald-900 cursor-pointer min-h-[40px]"
            >
              <ClipboardPlus className="w-4 h-4" />
              <span>Назначить первое задание</span>
            </button>
          </div>
        </div>
      )}

      {/* Students Grid */}
      {students.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <p className="text-sm text-stone-600">
            У вас пока нет добавленных учеников. Нажмите «Добавить ученика», чтобы создать первый
            профиль и получить индивидуальную ссылку.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students.map((stu) => {
            const stuAssignments = assignments.filter((a) => a.studentId === stu.id);
            const completedCount = stuAssignments.filter((a) => a.status === 'completed').length;
            const pendingCount = stuAssignments.filter((a) => a.status === 'pending').length;

            const stuAttempts = attempts.filter((at) => at.studentId === stu.id);
            const stuSessions = sessions.filter((s) => s.studentId === stu.id);
            const totalExamples =
              stuAttempts.reduce((acc, a) => acc + a.totalCount, 0) + stuSessions.length;
            const totalCorrect =
              stuAttempts.reduce((acc, a) => acc + a.correctCount, 0) +
              stuSessions.filter((s) => s.isCorrect).length;
            const accuracy =
              totalExamples > 0 ? Math.round((totalCorrect / totalExamples) * 100) : null;

            const needsPasswordSetup = !stu.passwordHash;
            const isCopied = copiedId === stu.id;

            return (
              <div
                key={stu.id}
                className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-amber-300 transition-colors"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-lg font-bold text-stone-900">
                        {stu.name}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                        <span>
                          Логин: <strong className="font-mono text-stone-800">{stu.login}</strong>
                        </span>
                        <span>·</span>
                        <span>{stu.group}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-200 px-2 py-1 font-mono text-xs font-bold text-amber-800 tabular-nums">
                        <Trophy className="w-3.5 h-3.5 text-amber-600" />
                        {stu.trophies}
                      </span>

                      {confirmDeleteId === stu.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveStudent(stu.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded bg-red-600 px-2 py-1 text-[11px] font-bold text-white cursor-pointer"
                          >
                            Да
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded bg-stone-200 px-2 py-1 text-[11px] font-medium text-stone-700 cursor-pointer"
                          >
                            Нет
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(stu.id)}
                          aria-label={`Удалить ${stu.name}`}
                          className="p-1.5 text-stone-400 hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Stats Mini Grid */}
                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-stone-50 border border-stone-100 p-3 text-center">
                    <div>
                      <div className="text-[11px] text-stone-500">Задания</div>
                      <div className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-stone-900 tabular-nums">
                        {completedCount} / {stuAssignments.length}
                      </div>
                      {pendingCount > 0 && (
                        <div className="text-[10px] font-medium text-amber-700">
                          Ждёт: {pendingCount}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="text-[11px] text-stone-500">Точность</div>
                      <div className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-stone-900 tabular-nums">
                        {accuracy !== null ? `${accuracy}%` : '—'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-stone-500">Баллы</div>
                      <div className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-stone-900 tabular-nums">
                        {stu.points} ({stu.points % POINTS_PER_TROPHY}/{POINTS_PER_TROPHY})
                      </div>
                    </div>
                  </div>

                  {needsPasswordSetup && (
                    <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                      Задайте пароль ученику, чтобы он мог входить по своей ссылке.
                    </div>
                  )}

                  {editingPwdStudentId === stu.id && (
                    <form
                      onSubmit={(e) => handleSavePassword(e, stu.id)}
                      className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 p-2.5"
                    >
                      <input
                        type="text"
                        required
                        value={newPwdValue}
                        onChange={(e) => setNewPwdValue(e.target.value)}
                        placeholder="Новый пароль (мин. 3 симв.)"
                        className="flex-1 min-w-[140px] rounded border border-stone-300 bg-white px-2.5 py-1.5 font-mono text-xs outline-none focus:border-amber-500"
                      />
                      <button
                        type="submit"
                        className="rounded bg-stone-900 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                      >
                        Сохранить
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPwdStudentId(null);
                          setPwdError(null);
                        }}
                        className="text-xs text-stone-500 underline cursor-pointer"
                      >
                        Отмена
                      </button>
                      {pwdError && (
                        <div className="w-full text-[11px] text-red-700">{pwdError}</div>
                      )}
                    </form>
                  )}
                </div>

                {/* Actions */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100">
                  <button
                    type="button"
                    onClick={() => handleCopyStudentLink(stu)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-3 py-2 text-xs font-bold text-stone-900 cursor-pointer min-h-[38px]"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-800" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                    <span>{isCopied ? 'Ссылка скопирована!' : 'Скопировать ссылку'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenAssignModal(stu.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 cursor-pointer min-h-[38px]"
                  >
                    <BookOpenCheck className="w-3.5 h-3.5 text-amber-600" />
                    <span>Назначить задание</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSelectStudentDetail(stu.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs font-semibold text-white cursor-pointer min-h-[38px]"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-amber-400" />
                    <span>Результаты и история</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditingPwdStudentId(editingPwdStudentId === stu.id ? null : stu.id);
                      setNewPwdValue('');
                      setPwdError(null);
                    }}
                    title="Изменить пароль ученика"
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 hover:bg-stone-100 px-2.5 py-2 text-xs font-medium text-stone-700 cursor-pointer min-h-[38px]"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Пароль</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Sync Homework Result Link sent by Student from their phone */}
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-start gap-3">
          <Link2 className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <h2 className="font-display text-sm sm:text-base font-bold text-stone-900">
              Загрузить результат ученика (если отправлен с телефона)
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              Когда ученик решает домашнее задание на своём телефоне, он может скопировать ссылку
              отчёта. Вставьте её сюда (или откройте напрямую в браузере), чтобы сохранить ответы в
              вашу базу.
            </p>
            <form
              onSubmit={handleApplySubmissionLink}
              className="mt-3 flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={syncLinkInput}
                onChange={(e) => setSyncLinkInput(e.target.value)}
                placeholder="Вставьте ссылку результата (?hwres=...)"
                className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-xs sm:text-sm outline-none focus:border-amber-500 min-h-[40px]"
              />
              <button
                type="submit"
                className="rounded-lg bg-stone-900 hover:bg-stone-800 px-4 py-2 text-xs sm:text-sm font-bold text-white cursor-pointer min-h-[40px] shrink-0"
              >
                Добавить в отчёты
              </button>
            </form>
            {syncFeedback && (
              <div
                className={`mt-2 text-xs font-medium ${
                  syncFeedback.ok ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {syncFeedback.text}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
