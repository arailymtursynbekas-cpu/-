import React, { useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  Instagram,
  KeyRound,
  MessageCircle,
  Phone,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Teacher } from '../types/trainer';
import { StudentPortalPayload } from '../utils/portalShare';
import { BrandLogo } from './BrandLogo';

interface AuthPortalViewProps {
  starterTeacherUnclaimed: boolean;
  starterTeacher?: Teacher;
  portalInvite: StudentPortalPayload | null;
  onTeacherLogin: (login: string, password: string) => Promise<void>;
  onTeacherClaimStarter: (name: string, login: string, password: string) => Promise<void>;
  onTeacherRegister: (name: string, login: string, password: string) => Promise<void>;
  onStudentLogin: (login: string, password: string) => Promise<void>;
}

export const AuthPortalView: React.FC<AuthPortalViewProps> = ({
  starterTeacherUnclaimed,
  starterTeacher,
  portalInvite,
  onTeacherLogin,
  onTeacherClaimStarter,
  onTeacherRegister,
  onStudentLogin,
}) => {
  const [roleTab, setRoleTab] = useState<'student' | 'teacher'>(
    portalInvite ? 'student' : 'teacher'
  );
  const [teacherMode, setTeacherMode] = useState<'claim' | 'login' | 'register'>(
    starterTeacherUnclaimed ? 'claim' : 'login'
  );

  // Student form
  const [stuLogin, setStuLogin] = useState(portalInvite?.student.login ?? '');
  const [stuPassword, setStuPassword] = useState('');

  // Teacher form
  const [tName, setTName] = useState(
    starterTeacherUnclaimed ? starterTeacher?.name ?? 'Арайлым Асылханқызы' : ''
  );
  const [tLogin, setTLogin] = useState(
    starterTeacherUnclaimed ? starterTeacher?.login ?? 'arailym' : ''
  );
  const [tPassword, setTPassword] = useState('');
  const [tPasswordConfirm, setTPasswordConfirm] = useState('');

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onStudentLogin(stuLogin, stuPassword);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Неверный логин или пароль.');
    } finally {
      setBusy(false);
    }
  };

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (teacherMode === 'claim') {
        if (tPassword.length < 4) {
          throw new Error('Пароль должен содержать минимум 4 символа.');
        }
        if (tPassword !== tPasswordConfirm) {
          throw new Error('Пароли не совпадают.');
        }
        await onTeacherClaimStarter(tName, tLogin, tPassword);
      } else if (teacherMode === 'register') {
        if (!tName.trim()) {
          throw new Error('Введите имя и фамилию преподавателя.');
        }
        if (tPassword.length < 4) {
          throw new Error('Пароль должен содержать минимум 4 символа.');
        }
        if (tPassword !== tPasswordConfirm) {
          throw new Error('Пароли не совпадают.');
        }
        await onTeacherRegister(tName, tLogin, tPassword);
      } else {
        await onTeacherLogin(tLogin, tPassword);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAF8] flex flex-col justify-between">
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Brand & Platform Intro */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-4">
              <BrandLogo size="lg" />
              <div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-stone-900">
                  БҮРКІТ оқу орталығы
                </div>
                <div className="text-sm text-stone-600">
                  Образовательная платформа по ментальной арифметике
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 space-y-3 text-sm text-stone-700">
              <div className="font-display font-bold text-base text-stone-900">
                Кабинеты преподавателя и учеников
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-stone-600">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    У каждого преподавателя — свой список учеников, назначение индивидуальных
                    заданий и подробный разбор ошибок.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <GraduationCap className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    У каждого ученика — личный кабинет с тренажёром, письменными бланками,
                    13-разрядным абакусом, домашними заданиями и кубками.
                  </span>
                </li>
              </ul>

              <div className="pt-3 border-t border-stone-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-stone-600">
                <a
                  href="tel:87476950523"
                  className="inline-flex items-center gap-1 font-mono hover:text-amber-700"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-600" />
                  <span>87476950523</span>
                </a>
                <a
                  href="https://wa.me/77476950523"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono hover:text-emerald-700"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp: 87476950523</span>
                </a>
                <a
                  href="https://instagram.com/burkit_oku_ortalygy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-amber-700"
                >
                  <Instagram className="w-3.5 h-3.5 text-amber-600" />
                  <span>@burkit_oku_ortalygy</span>
                </a>
              </div>
            </div>
          </div>

          {/* Role Login Card */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs">
              {/* Role Switcher */}
              <div className="grid grid-cols-2 gap-2 rounded-xl bg-stone-100 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setRoleTab('student');
                    setError(null);
                  }}
                  className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    roleTab === 'student'
                      ? 'bg-[#F7B940] text-stone-900 shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Вход ученика
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRoleTab('teacher');
                    setError(null);
                  }}
                  className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    roleTab === 'teacher'
                      ? 'bg-stone-900 text-white shadow-xs'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Кабинет преподавателя
                </button>
              </div>

              {portalInvite && roleTab === 'student' && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs sm:text-sm text-stone-800">
                  <div className="font-bold text-stone-900">
                    Индивидуальная ссылка: {portalInvite.student.name}
                  </div>
                  <div className="mt-0.5 text-stone-600">
                    Преподаватель: {portalInvite.teacherName} · Загружено заданий:{' '}
                    {portalInvite.assignments.length}. Введите пароль от вашего кабинета.
                  </div>
                </div>
              )}

              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs sm:text-sm text-red-800">
                  {error}
                </div>
              )}

              {roleTab === 'student' ? (
                <form onSubmit={handleStudentSubmit} className="space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      Вход в личный кабинет ученика
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                      Введите логин и пароль, которые выдал ваш преподаватель.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Логин ученика
                    </label>
                    <input
                      type="text"
                      required
                      value={stuLogin}
                      onChange={(e) => setStuLogin(e.target.value)}
                      placeholder="Например: amir2026"
                      className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Пароль
                    </label>
                    <input
                      type="password"
                      required
                      value={stuPassword}
                      onChange={(e) => setStuPassword(e.target.value)}
                      placeholder="Введите пароль"
                      className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] py-3 font-display text-sm font-bold text-stone-900 cursor-pointer disabled:opacity-60 min-h-[46px]"
                  >
                    <span>Войти в кабинет</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleTeacherSubmit} className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-bold text-stone-900">
                      {teacherMode === 'claim'
                        ? 'Настройка кабинета преподавателя'
                        : teacherMode === 'register'
                          ? 'Регистрация преподавателя'
                          : 'Вход для преподавателя'}
                    </h2>

                    <div className="flex items-center gap-2 text-xs">
                      {teacherMode !== 'login' && !starterTeacherUnclaimed && (
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherMode('login');
                            setError(null);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-amber-800 hover:underline cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          Уже есть аккаунт
                        </button>
                      )}
                      {teacherMode !== 'register' && (
                        <button
                          type="button"
                          onClick={() => {
                            setTeacherMode('register');
                            setTName('');
                            setTLogin('');
                            setTPassword('');
                            setTPasswordConfirm('');
                            setError(null);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-amber-800 hover:underline cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Новый преподаватель
                        </button>
                      )}
                    </div>
                  </div>

                  {teacherMode === 'claim' && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-stone-700">
                      Первый запуск: задайте ваш пароль для защиты кабинета преподавателя и списка
                      учеников.
                    </div>
                  )}

                  {(teacherMode === 'claim' || teacherMode === 'register') && (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Имя и фамилия преподавателя
                      </label>
                      <input
                        type="text"
                        required
                        value={tName}
                        onChange={(e) => setTName(e.target.value)}
                        placeholder="Например: Арайлым Асылханқызы"
                        className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Логин
                    </label>
                    <input
                      type="text"
                      required
                      value={tLogin}
                      onChange={(e) => setTLogin(e.target.value)}
                      placeholder="Логин преподавателя"
                      className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Пароль
                    </label>
                    <input
                      type="password"
                      required
                      value={tPassword}
                      onChange={(e) => setTPassword(e.target.value)}
                      placeholder="Минимум 4 символа"
                      className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                    />
                  </div>

                  {(teacherMode === 'claim' || teacherMode === 'register') && (
                    <div>
                      <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Повторите пароль
                      </label>
                      <input
                        type="password"
                        required
                        value={tPasswordConfirm}
                        onChange={(e) => setTPasswordConfirm(e.target.value)}
                        placeholder="Повторите пароль"
                        className="w-full rounded-lg border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-amber-500 min-h-[44px]"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={busy}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-stone-900 hover:bg-stone-800 py-3 font-display text-sm font-bold text-white cursor-pointer disabled:opacity-60 min-h-[46px]"
                  >
                    <KeyRound className="w-4 h-4 text-amber-400" />
                    <span>
                      {teacherMode === 'claim'
                        ? 'Создать пароль и войти'
                        : teacherMode === 'register'
                          ? 'Зарегистрироваться и войти'
                          : 'Войти в кабинет преподавателя'}
                    </span>
                  </button>

                  {starterTeacherUnclaimed && teacherMode === 'register' && (
                    <button
                      type="button"
                      onClick={() => {
                        setTeacherMode('claim');
                        setTName(starterTeacher?.name ?? 'Арайлым Асылханқызы');
                        setTLogin(starterTeacher?.login ?? 'arailym');
                        setError(null);
                      }}
                      className="w-full text-center text-xs text-stone-500 hover:text-stone-800 underline cursor-pointer"
                    >
                      Вернуться к настройке основного кабинета
                    </button>
                  )}
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-stone-200 bg-white px-4 py-4 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} БҮРКІТ оқу орталығы · Автор: Арайлым Асылханқызы
      </footer>
    </div>
  );
};
