import React, { useEffect, useMemo, useState } from 'react';
import {
  Instagram,
  LogOut,
  Menu,
  MessageCircle,
  Phone,
  Shield,
  User,
  X,
} from 'lucide-react';
import {
  DEFAULT_TEACHER_ID,
  addAssignmentRecord,
  addSessionRecord,
  addStudentRecord,
  addStudentWithCredentials,
  applyWorksheetScore,
  authenticateStudent,
  authenticateTeacher,
  claimStarterTeacherPassword,
  deleteAssignmentRecord,
  loadAuthSession,
  loadDatabase,
  mergeHomeworkSubmissionPayload,
  mergeStudentPortalPayload,
  recordHomeworkAttempt,
  registerTeacherAccount,
  removeStudentRecord,
  resetDatabaseToSeed,
  saveAuthSession,
  saveDatabase,
  updateStudentPassword,
} from './data/database';
import {
  AuthSession,
  HomeworkAssignment,
  HomeworkAttempt,
  SessionRecord,
  TrainerDatabase,
  TrainingConfig,
  TrainingMode,
} from './types/trainer';
import { getModeMeta } from './utils/mathEngine';
import { TrophyAwardPayload, decodeAwardPayload } from './utils/awardShare';
import { WorksheetResultPayload, decodeWorksheetResult } from './utils/worksheetShare';
import {
  HomeworkSubmissionPayload,
  StudentPortalPayload,
  decodeHomeworkSubmissionInput,
  decodeStudentPortalToken,
} from './utils/portalShare';
import { ModeGrid } from './components/ModeGrid';
import { SettingsView } from './components/SettingsView';
import { TrainingStage } from './components/TrainingStage';
import { AbacusSandboxView } from './components/AbacusSandboxView';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AboutMethodologyView } from './components/AboutMethodologyView';
import { BrandLogo } from './components/BrandLogo';
import { TrophyCertificateView } from './components/TrophyCertificateView';
import { WorksheetView } from './components/WorksheetView';
import { WorksheetResultView } from './components/WorksheetResultView';
import { AuthPortalView } from './components/AuthPortalView';
import { TeacherStudentsView } from './components/TeacherStudentsView';
import { TeacherStudentDetailView } from './components/TeacherStudentDetailView';
import { AssignHomeworkForm, AssignHomeworkModal } from './components/AssignHomeworkModal';
import { HomeworkRunnerView } from './components/HomeworkRunnerView';
import {
  StudentAwardsView,
  StudentHomeworkView,
  StudentResultsView,
} from './components/StudentCabinetViews';

type TeacherTab = 'students' | 'assign' | 'trainer' | 'worksheet' | 'abacus' | 'stats' | 'about';
type StudentTab = 'trainer' | 'worksheet' | 'abacus' | 'homework' | 'results' | 'awards';
type PublicView = 'award' | 'sheet_result' | null;
type TrainerStep = 'modes' | 'settings' | 'stage';

function parseInitialUrl(): {
  award: TrophyAwardPayload | null;
  sheet: WorksheetResultPayload | null;
  portal: StudentPortalPayload | null;
  hwres: HomeworkSubmissionPayload | null;
} {
  if (typeof window === 'undefined') {
    return { award: null, sheet: null, portal: null, hwres: null };
  }
  const params = new URLSearchParams(window.location.search);
  const awardTok = params.get('award');
  const sheetTok = params.get('sheet');
  const portalTok = params.get('portal');
  const hwresTok = params.get('hwres');

  return {
    award: awardTok ? decodeAwardPayload(awardTok) : null,
    sheet: sheetTok ? decodeWorksheetResult(sheetTok) : null,
    portal: portalTok ? decodeStudentPortalToken(portalTok) : null,
    hwres: hwresTok ? decodeHomeworkSubmissionInput(hwresTok) : null,
  };
}

export default function App() {
  const [urlBoot] = useState(() => parseInitialUrl());

  const [db, setDb] = useState<TrainerDatabase>(() => {
    let initial = loadDatabase();
    if (urlBoot.portal) {
      initial = mergeStudentPortalPayload(initial, urlBoot.portal);
    }
    return initial;
  });

  const [authSession, setAuthSession] = useState<AuthSession>(() => loadAuthSession());
  const [pendingHwSubmission, setPendingHwSubmission] =
    useState<HomeworkSubmissionPayload | null>(urlBoot.hwres);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  // Public standalone shared views (?award= / ?sheet=)
  const [viewingAward, setViewingAward] = useState<TrophyAwardPayload | null>(urlBoot.award);
  const [viewingSheetResult, setViewingSheetResult] =
    useState<WorksheetResultPayload | null>(urlBoot.sheet);
  const [publicView, setPublicView] = useState<PublicView>(() =>
    urlBoot.award ? 'award' : urlBoot.sheet ? 'sheet_result' : null
  );

  // Role tabs
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('students');
  const [studentTab, setStudentTab] = useState<StudentTab>(() =>
    urlBoot.portal ? 'homework' : 'trainer'
  );
  const [trainerStep, setTrainerStep] = useState<TrainerStep>('modes');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Teacher subviews & modals
  const [detailStudentId, setDetailStudentId] = useState<string | null>(null);
  const [assignModalStudentId, setAssignModalStudentId] = useState<string | null>(null);

  // Student active homework runner
  const [runningAssignment, setRunningAssignment] = useState<HomeworkAssignment | null>(null);

  const [config, setConfig] = useState<TrainingConfig>({
    mode: 'simple',
    digits: 1,
    speed: 1.0,
    rows: 5,
    displayMode: 'digits',
    soundEnabled: true,
    voiceEnabled: false,
  });

  // Sync auth session to localStorage
  useEffect(() => {
    saveAuthSession(authSession);
  }, [authSession]);

  // If ?portal= was opened and someone else was logged in, require login for that invited student unless already logged in as them
  const portalInviteForAuth = useMemo(() => {
    if (!urlBoot.portal) return null;
    if (
      authSession?.role === 'student' &&
      authSession.studentId === urlBoot.portal.student.id
    ) {
      return null;
    }
    return urlBoot.portal;
  }, [urlBoot.portal, authSession]);

  // Current Teacher (strictly isolated)
  const currentTeacher = useMemo(() => {
    if (authSession?.role !== 'teacher') return undefined;
    return db.teachers.find((t) => t.id === authSession.teacherId);
  }, [authSession, db.teachers]);

  // Current Student (strictly isolated)
  const currentStudent = useMemo(() => {
    if (authSession?.role === 'student') {
      return db.students.find((s) => s.id === authSession.studentId);
    }
    if (authSession?.role === 'teacher') {
      const own = db.students.filter((s) => s.teacherId === authSession.teacherId);
      return own.find((s) => s.id === db.activeStudentId) ?? own[0];
    }
    return undefined;
  }, [authSession, db.students, db.activeStudentId]);

  // Auto-merge pending ?hwres= link once a teacher is logged in
  useEffect(() => {
    if (!pendingHwSubmission || authSession?.role !== 'teacher' || !currentTeacher) return;
    const targetStu = db.students.find(
      (s) => s.id === pendingHwSubmission.attempt.studentId && s.teacherId === currentTeacher.id
    );
    if (!targetStu) {
      setSyncNotice(
        `Ссылка результата относится к ученику из другого кабинета (${pendingHwSubmission.studentName}).`
      );
      setPendingHwSubmission(null);
      return;
    }
    const res = mergeHomeworkSubmissionPayload(db, pendingHwSubmission);
    if (res.merged) {
      setDb(res.db);
      setSyncNotice(
        `Результат домашнего задания от «${pendingHwSubmission.studentName}» успешно сохранён!`
      );
      setDetailStudentId(targetStu.id);
      setTeacherTab('students');
    } else if (res.alreadyExists) {
      setSyncNotice(`Этот результат от «${pendingHwSubmission.studentName}» уже загружен.`);
    }
    setPendingHwSubmission(null);
    if (typeof window !== 'undefined' && window.location.search.includes('hwres=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [pendingHwSubmission, authSession, currentTeacher, db]);

  // Scoped datasets for Teacher vs Student
  const teacherStudents = useMemo(() => {
    if (!currentTeacher) return [];
    return db.students.filter((s) => s.teacherId === currentTeacher.id);
  }, [db.students, currentTeacher]);

  const teacherStudentIds = useMemo(
    () => new Set(teacherStudents.map((s) => s.id)),
    [teacherStudents]
  );

  const teacherSessions = useMemo(
    () => db.sessions.filter((s) => teacherStudentIds.has(s.studentId)),
    [db.sessions, teacherStudentIds]
  );

  const teacherAssignments = useMemo(() => {
    if (!currentTeacher) return [];
    return db.assignments.filter(
      (a) => a.teacherId === currentTeacher.id && teacherStudentIds.has(a.studentId)
    );
  }, [db.assignments, currentTeacher, teacherStudentIds]);

  const teacherAttempts = useMemo(() => {
    if (!currentTeacher) return [];
    return db.attempts.filter(
      (a) => a.teacherId === currentTeacher.id && teacherStudentIds.has(a.studentId)
    );
  }, [db.attempts, currentTeacher, teacherStudentIds]);

  const scopedTeacherDb: TrainerDatabase = useMemo(
    () => ({
      ...db,
      students: teacherStudents,
      sessions: teacherSessions,
      assignments: teacherAssignments,
      attempts: teacherAttempts,
    }),
    [db, teacherStudents, teacherSessions, teacherAssignments, teacherAttempts]
  );

  const studentSessions = useMemo(() => {
    if (!currentStudent) return [];
    return db.sessions.filter((s) => s.studentId === currentStudent.id);
  }, [db.sessions, currentStudent]);

  const studentAssignments = useMemo(() => {
    if (!currentStudent) return [];
    return db.assignments.filter((a) => a.studentId === currentStudent.id);
  }, [db.assignments, currentStudent]);

  const studentAttempts = useMemo(() => {
    if (!currentStudent) return [];
    return db.attempts.filter((a) => a.studentId === currentStudent.id);
  }, [db.attempts, currentStudent]);

  const activeStudentStats = useMemo(() => {
    if (!currentStudent) return { count: 0, accuracy: null };
    if (studentSessions.length === 0) return { count: 0, accuracy: null };
    const ok = studentSessions.filter((s) => s.isCorrect).length;
    return {
      count: studentSessions.length,
      accuracy: Math.round((ok / studentSessions.length) * 100),
    };
  }, [currentStudent, studentSessions]);

  const pendingHomeworkCount = useMemo(
    () => studentAssignments.filter((a) => a.status === 'pending').length,
    [studentAssignments]
  );

  // === AUTH HANDLERS ===
  const starterTeacher = db.teachers.find((t) => t.id === DEFAULT_TEACHER_ID);
  const starterTeacherUnclaimed = Boolean(starterTeacher && !starterTeacher.passwordHash);

  const handleTeacherLogin = async (login: string, password: string) => {
    const teacher = await authenticateTeacher(db, login, password);
    if (!teacher) {
      throw new Error('Неверный логин или пароль преподавателя.');
    }
    setAuthSession({ role: 'teacher', teacherId: teacher.id });
    setTeacherTab('students');
    setDetailStudentId(null);
    setPublicView(null);
  };

  const handleTeacherClaimStarter = async (
    name: string,
    login: string,
    password: string
  ) => {
    const res = await claimStarterTeacherPassword(db, { name, login, password });
    setDb(res.db);
    setAuthSession({ role: 'teacher', teacherId: res.teacher.id });
    setTeacherTab('students');
    setDetailStudentId(null);
    setPublicView(null);
  };

  const handleTeacherRegister = async (
    name: string,
    login: string,
    password: string
  ) => {
    const res = await registerTeacherAccount(db, { name, login, password });
    setDb(res.db);
    setAuthSession({ role: 'teacher', teacherId: res.teacher.id });
    setTeacherTab('students');
    setDetailStudentId(null);
    setPublicView(null);
  };

  const handleStudentLogin = async (login: string, password: string) => {
    const stu = await authenticateStudent(db, login, password);
    if (!stu) {
      throw new Error(
        'Неверный логин или пароль. Если пароль ещё не задан, попросите преподавателя установить его в разделе «Мои ученики».'
      );
    }
    const teacher = db.teachers.find((t) => t.id === stu.teacherId);
    setAuthSession({
      role: 'student',
      studentId: stu.id,
      teacherId: stu.teacherId,
      teacherName: teacher?.name,
    });
    setStudentTab(urlBoot.portal ? 'homework' : 'trainer');
    setTrainerStep('modes');
    setRunningAssignment(null);
    setPublicView(null);
    if (typeof window !== 'undefined' && window.location.search.includes('portal=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const handleLogout = () => {
    setAuthSession(null);
    setDetailStudentId(null);
    setRunningAssignment(null);
    setMobileMenuOpen(false);
    setPublicView(null);
  };

  // === COMMON TRAINER & WORKSHEET HANDLERS ===
  const handleSelectMode = (mode: TrainingMode) => {
    const meta = getModeMeta(mode);
    setConfig((prev) => ({
      ...prev,
      mode,
      digits:
        meta.minDigits && prev.digits < meta.minDigits ? meta.minDigits : prev.digits,
    }));
    setTrainerStep('settings');
  };

  const handleRecordSession = (record: Omit<SessionRecord, 'id' | 'timestamp'>) => {
    setDb((prev) => addSessionRecord(prev, record));
  };

  const handleWorksheetFinished = (result: WorksheetResultPayload) => {
    if (currentStudent) {
      setDb((prev) => applyWorksheetScore(prev, currentStudent.id, result.finalScore));
    }
  };

  const handleOpenCertificate = (award: TrophyAwardPayload) => {
    setViewingAward(award);
    setPublicView('award');
  };

  const handleOpenWorksheetResult = (result: WorksheetResultPayload) => {
    setViewingSheetResult(result);
    setPublicView('sheet_result');
  };

  // === TEACHER HANDLERS ===
  const handleAddStudentWithCreds = async (payload: {
    name: string;
    login: string;
    password: string;
    group?: string;
  }) => {
    if (!currentTeacher) throw new Error('Нет активного преподавателя.');
    const res = await addStudentWithCredentials(db, {
      ...payload,
      teacherId: currentTeacher.id,
    });
    setDb(res.db);
    return res.student;
  };

  const handleUpdateStudentPwd = async (
    studentId: string,
    newPassword: string,
    newLogin?: string
  ) => {
    const next = await updateStudentPassword(db, studentId, newPassword, newLogin);
    setDb(next);
  };

  const handleAssignHomework = (payload: {
    studentId: string;
    title: string;
    mode: TrainingMode;
    digits: 1 | 2 | 3 | 4;
    rows: number;
    speed: number;
    displayMode: 'digits' | 'abacus' | 'mixed';
    exampleCount: number;
    format: 'trainer' | 'worksheet';
    dueDate: string;
  }) => {
    if (!currentTeacher) return;
    const res = addAssignmentRecord(db, {
      ...payload,
      teacherId: currentTeacher.id,
    });
    setDb(res.db);
  };

  const handleImportHomeworkLink = (rawLink: string): { ok: boolean; message: string } => {
    if (!currentTeacher) {
      return { ok: false, message: 'Войдите как преподаватель.' };
    }
    const parsed = decodeHomeworkSubmissionInput(rawLink);
    if (!parsed) {
      return {
        ok: false,
        message: 'Не удалось распознать ссылку результата. Проверьте, что ссылка скопирована полностью.',
      };
    }
    const targetStu = teacherStudents.find((s) => s.id === parsed.attempt.studentId);
    if (!targetStu) {
      return {
        ok: false,
        message: `Ученик «${parsed.studentName}» не относится к вашему списку учеников.`,
      };
    }
    const res = mergeHomeworkSubmissionPayload(db, parsed);
    if (res.alreadyExists) {
      return { ok: false, message: 'Этот отчёт уже был добавлен ранее.' };
    }
    setDb(res.db);
    return {
      ok: true,
      message: `Результат от «${targetStu.name}» загружен: ${parsed.attempt.accuracyPct}% (${parsed.attempt.correctCount}/${parsed.attempt.totalCount}).`,
    };
  };

  // === STUDENT HOMEWORK COMPLETION ===
  const handleCompleteHomework = (
    attemptInput: Omit<HomeworkAttempt, 'id' | 'completedAt'>
  ): HomeworkAttempt => {
    const res = recordHomeworkAttempt(db, attemptInput);
    setDb(res.db);
    return res.attempt;
  };

  // === PUBLIC STANDALONE LINKS (?award= / ?sheet=) ===
  if (publicView === 'award' && viewingAward) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-stone-900">
        <TrophyCertificateView
          award={viewingAward}
          onBackToTrainer={() => {
            setPublicView(null);
            if (typeof window !== 'undefined' && window.location.search.includes('award=')) {
              window.history.replaceState({}, '', window.location.pathname);
            }
          }}
        />
      </div>
    );
  }

  if (publicView === 'sheet_result' && viewingSheetResult) {
    return (
      <div className="min-h-screen bg-[#FAFAF8] text-stone-900">
        <WorksheetResultView
          result={viewingSheetResult}
          onBackToTrainer={() => {
            setPublicView(null);
            if (typeof window !== 'undefined' && window.location.search.includes('sheet=')) {
              window.history.replaceState({}, '', window.location.pathname);
            }
          }}
        />
      </div>
    );
  }

  // === AUTHENTICATION GATE ===
  if (!authSession || (authSession.role === 'teacher' && !currentTeacher) || (authSession.role === 'student' && !currentStudent) || portalInviteForAuth) {
    return (
      <AuthPortalView
        starterTeacherUnclaimed={starterTeacherUnclaimed}
        starterTeacher={starterTeacher}
        portalInvite={portalInviteForAuth}
        onTeacherLogin={handleTeacherLogin}
        onTeacherClaimStarter={handleTeacherClaimStarter}
        onTeacherRegister={handleTeacherRegister}
        onStudentLogin={handleStudentLogin}
      />
    );
  }

  const isTeacher = authSession.role === 'teacher';

  const teacherNavItems: { id: TeacherTab; label: string }[] = [
    { id: 'students', label: 'Мои ученики' },
    { id: 'assign', label: 'Назначить задание' },
    { id: 'trainer', label: 'Тренажёр' },
    { id: 'worksheet', label: 'Бланк' },
    { id: 'abacus', label: 'Абакус' },
    { id: 'stats', label: 'JSON-база' },
    { id: 'about', label: 'О методике' },
  ];

  const studentNavItems: { id: StudentTab; label: string; badge?: number }[] = [
    { id: 'trainer', label: 'Тренажёр' },
    { id: 'worksheet', label: 'Письменный формат' },
    { id: 'abacus', label: 'Абакус' },
    {
      id: 'homework',
      label: 'Домашние задания',
      badge: pendingHomeworkCount > 0 ? pendingHomeworkCount : undefined,
    },
    { id: 'results', label: 'Мои результаты' },
    { id: 'awards', label: 'Мои награды' },
  ];

  const navigateTeacher = (tab: TeacherTab) => {
    setTeacherTab(tab);
    if (tab !== 'students') setDetailStudentId(null);
    if (tab === 'trainer') setTrainerStep('modes');
    setMobileMenuOpen(false);
  };

  const navigateStudent = (tab: StudentTab) => {
    setStudentTab(tab);
    setRunningAssignment(null);
    if (tab === 'trainer') setTrainerStep('modes');
    setMobileMenuOpen(false);
  };

  const detailStudent =
    isTeacher && detailStudentId
      ? teacherStudents.find((s) => s.id === detailStudentId) ?? null
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF8] text-stone-900">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Title with Logo and Contacts */}
          <div className="flex items-center gap-3.5 shrink-0">
            <button
              type="button"
              onClick={() => (isTeacher ? navigateTeacher('students') : navigateStudent('trainer'))}
              className="inline-flex items-center gap-2 font-display text-lg sm:text-xl font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BrandLogo size="sm" />
              <span>БҮРКІТ</span>
            </button>

            <div className="hidden xl:flex flex-col border-l border-stone-200 pl-3.5 text-[11px] leading-tight text-stone-600">
              <div className="flex items-center gap-2 whitespace-nowrap">
                <a
                  href="tel:87476950523"
                  className="inline-flex items-center gap-1 font-mono font-medium hover:text-amber-700"
                >
                  <Phone className="w-3 h-3 text-amber-600 shrink-0" />
                  <span>87476950523</span>
                </a>
                <span aria-hidden="true" className="text-stone-300">·</span>
                <a
                  href="https://wa.me/77476950523"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-mono font-medium hover:text-emerald-700"
                >
                  <MessageCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                  <span>WhatsApp: 87476950523</span>
                </a>
              </div>
              <a
                href="https://instagram.com/burkit_oku_ortalygy"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 hover:text-amber-700 whitespace-nowrap"
              >
                <Instagram className="w-3 h-3 text-amber-600 shrink-0" />
                <span>@burkit_oku_ortalygy</span>
              </a>
            </div>
          </div>

          {/* Zone 2: Desktop Role Navigation */}
          <nav
            aria-label="Навигация кабинета"
            className="hidden md:flex items-center gap-5 text-xs lg:text-sm font-medium text-stone-600 overflow-x-auto"
          >
            {isTeacher
              ? teacherNavItems.map((item) => {
                  const isActive = teacherTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateTeacher(item.id)}
                      className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-amber-500 text-stone-900 font-semibold'
                          : 'border-transparent hover:text-stone-900 hover:border-stone-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })
              : studentNavItems.map((item) => {
                  const isActive = studentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => navigateStudent(item.id)}
                      className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                        isActive
                          ? 'border-amber-500 text-stone-900 font-semibold'
                          : 'border-transparent hover:text-stone-900 hover:border-stone-300'
                      }`}
                    >
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <span className="rounded bg-amber-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-950 leading-none">
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
          </nav>

          {/* Zone 3: Signed-in Profile & Logout */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-800 max-w-[165px]">
              {isTeacher ? (
                <Shield className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              )}
              <span className="truncate">
                {isTeacher ? currentTeacher?.name : currentStudent?.name}
              </span>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              title="Выйти из аккаунта"
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 cursor-pointer shrink-0 min-h-[38px]"
            >
              <LogOut className="w-3.5 h-3.5 text-stone-600" />
              <span>Выйти</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Меню"
              className="md:hidden rounded-lg p-2 text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Horizontal Nav Strip (Always 1-tap reachable on Phones) */}
        <div className="md:hidden border-t border-stone-100 bg-stone-50/70 px-3 py-2 flex items-center gap-2 overflow-x-auto">
          {isTeacher
            ? teacherNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTeacher(item.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    teacherTab === item.id
                      ? 'bg-[#F7B940] text-stone-900'
                      : 'bg-white border border-stone-200 text-stone-700'
                  }`}
                >
                  {item.label}
                </button>
              ))
            : studentNavItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateStudent(item.id)}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                    studentTab === item.id
                      ? 'bg-[#F7B940] text-stone-900'
                      : 'bg-white border border-stone-200 text-stone-700'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="rounded bg-stone-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white leading-none">
                      {item.badge}
                    </span>
                  )}
                </button>
              ))}
        </div>

        {/* Mobile Dropdown (Contacts & Profile Info) */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-2 text-xs text-stone-600">
            <div className="font-semibold text-stone-900">
              {isTeacher ? `Преподаватель: ${currentTeacher?.name}` : `Ученик: ${currentStudent?.name}`}
            </div>
            <div className="flex flex-wrap items-center gap-4 pt-1">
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
        )}
      </header>

      {/* Auto-sync notice banner */}
      {syncNotice && (
        <div className="no-print mx-auto max-w-6xl w-full px-4 sm:px-6 mt-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-950">
            <span className="font-medium">{syncNotice}</span>
            <button
              type="button"
              onClick={() => setSyncNotice(null)}
              className="text-xs underline cursor-pointer shrink-0"
            >
              Скрыть
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {isTeacher && currentTeacher ? (
          <>
            {teacherTab === 'students' && !detailStudent && (
              <TeacherStudentsView
                teacher={currentTeacher}
                students={teacherStudents}
                assignments={teacherAssignments}
                attempts={teacherAttempts}
                sessions={teacherSessions}
                onAddStudent={handleAddStudentWithCreds}
                onUpdateStudentPassword={handleUpdateStudentPwd}
                onRemoveStudent={(id) => setDb((prev) => removeStudentRecord(prev, id))}
                onOpenAssignModal={(stuId) => setAssignModalStudentId(stuId)}
                onSelectStudentDetail={(stuId) => setDetailStudentId(stuId)}
                onImportHomeworkLink={handleImportHomeworkLink}
              />
            )}

            {teacherTab === 'students' && detailStudent && (
              <TeacherStudentDetailView
                teacher={currentTeacher}
                student={detailStudent}
                assignments={teacherAssignments.filter((a) => a.studentId === detailStudent.id)}
                attempts={teacherAttempts.filter((a) => a.studentId === detailStudent.id)}
                sessions={teacherSessions.filter((s) => s.studentId === detailStudent.id)}
                onBack={() => setDetailStudentId(null)}
                onOpenAssignModal={(stuId) => setAssignModalStudentId(stuId)}
                onDeleteAssignment={(hwId) => setDb((prev) => deleteAssignmentRecord(prev, hwId))}
              />
            )}

            {teacherTab === 'assign' && (
              <section className="mx-auto max-w-3xl px-4 sm:px-6 py-8 sm:py-10">
                <div className="mb-6 border-b border-stone-200 pb-5">
                  <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
                    Назначение индивидуального задания
                  </h1>
                  <p className="mt-1 text-sm text-stone-600">
                    Выберите ученика и настройте параметры задания — оно автоматически появится в его
                    личном кабинете.
                  </p>
                </div>
                <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
                  <AssignHomeworkForm
                    students={teacherStudents}
                    onAssign={handleAssignHomework}
                  />
                </div>
              </section>
            )}

            {teacherTab === 'trainer' && trainerStep === 'modes' && (
              <ModeGrid
                onSelectMode={handleSelectMode}
                activeStudent={currentStudent}
                studentSessionCount={activeStudentStats.count}
                studentAccuracy={activeStudentStats.accuracy}
                onOpenStats={() => navigateTeacher('students')}
                onOpenWorksheet={() => navigateTeacher('worksheet')}
              />
            )}

            {teacherTab === 'trainer' && trainerStep === 'settings' && (
              <SettingsView
                config={config}
                onChange={setConfig}
                onBack={() => setTrainerStep('modes')}
                onStart={() => setTrainerStep('stage')}
              />
            )}

            {teacherTab === 'trainer' && trainerStep === 'stage' && (
              <TrainingStage
                config={config}
                student={currentStudent}
                studentSessions={studentSessions}
                studentId={currentStudent?.id ?? 'stu-default'}
                studentName={currentStudent?.name ?? currentTeacher.name}
                studentPoints={currentStudent?.points ?? 0}
                studentTrophies={currentStudent?.trophies ?? 0}
                onBackToModes={() => setTrainerStep('modes')}
                onBackToSettings={() => setTrainerStep('settings')}
                onRecordSession={handleRecordSession}
                onOpenCertificate={handleOpenCertificate}
              />
            )}

            {teacherTab === 'worksheet' && (
              <WorksheetView
                defaultStudentName={currentStudent?.name ?? ''}
                studentPoints={currentStudent?.points ?? 0}
                onWorksheetFinished={handleWorksheetFinished}
                onOpenWorksheetResult={handleOpenWorksheetResult}
              />
            )}

            {teacherTab === 'abacus' && <AbacusSandboxView />}

            {teacherTab === 'stats' && (
              <AnalyticsDashboard
                db={scopedTeacherDb}
                onSelectActiveStudent={(stuId) =>
                  setDb((prev) => saveDatabase({ ...prev, activeStudentId: stuId }))
                }
                onAddStudent={(payload) =>
                  setDb((prev) =>
                    addStudentRecord(prev, { ...payload, teacherId: currentTeacher.id })
                  )
                }
                onRemoveStudent={(stuId) => setDb((prev) => removeStudentRecord(prev, stuId))}
                onImportDatabase={(nextDb) => setDb(saveDatabase(nextDb))}
                onResetDatabase={() => setDb(resetDatabaseToSeed())}
                onOpenCertificate={handleOpenCertificate}
              />
            )}

            {teacherTab === 'about' && (
              <AboutMethodologyView onGoToTrainer={() => navigateTeacher('trainer')} />
            )}
          </>
        ) : currentStudent ? (
          <>
            {runningAssignment ? (
              <HomeworkRunnerView
                assignment={runningAssignment}
                student={currentStudent}
                onComplete={handleCompleteHomework}
                onExit={() => {
                  setRunningAssignment(null);
                  setStudentTab('homework');
                }}
              />
            ) : (
              <>
                {studentTab === 'trainer' && trainerStep === 'modes' && (
                  <ModeGrid
                    onSelectMode={handleSelectMode}
                    activeStudent={currentStudent}
                    studentSessionCount={activeStudentStats.count}
                    studentAccuracy={activeStudentStats.accuracy}
                    onOpenStats={() => navigateStudent('results')}
                    onOpenWorksheet={() => navigateStudent('worksheet')}
                  />
                )}

                {studentTab === 'trainer' && trainerStep === 'settings' && (
                  <SettingsView
                    config={config}
                    onChange={setConfig}
                    onBack={() => setTrainerStep('modes')}
                    onStart={() => setTrainerStep('stage')}
                  />
                )}

                {studentTab === 'trainer' && trainerStep === 'stage' && (
                  <TrainingStage
                    config={config}
                    student={currentStudent}
                    studentSessions={studentSessions}
                    studentId={currentStudent.id}
                    studentName={currentStudent.name}
                    studentPoints={currentStudent.points}
                    studentTrophies={currentStudent.trophies}
                    onBackToModes={() => setTrainerStep('modes')}
                    onBackToSettings={() => setTrainerStep('settings')}
                    onRecordSession={handleRecordSession}
                    onOpenCertificate={handleOpenCertificate}
                  />
                )}

                {studentTab === 'worksheet' && (
                  <WorksheetView
                    defaultStudentName={currentStudent.name}
                    studentPoints={currentStudent.points}
                    onWorksheetFinished={handleWorksheetFinished}
                    onOpenWorksheetResult={handleOpenWorksheetResult}
                  />
                )}

                {studentTab === 'abacus' && <AbacusSandboxView />}

                {studentTab === 'homework' && (
                  <StudentHomeworkView
                    student={currentStudent}
                    assignments={studentAssignments}
                    attempts={studentAttempts}
                    onStartAssignment={(hw) => setRunningAssignment(hw)}
                  />
                )}

                {studentTab === 'results' && (
                  <StudentResultsView
                    student={currentStudent}
                    attempts={studentAttempts}
                    sessions={studentSessions}
                  />
                )}

                {studentTab === 'awards' && (
                  <StudentAwardsView
                    student={currentStudent}
                    sessions={studentSessions}
                    onOpenCertificate={handleOpenCertificate}
                  />
                )}
              </>
            )}
          </>
        ) : null}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="no-print border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-500">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <div className="flex items-center gap-2.5">
              <BrandLogo size="sm" />
              <span>© {new Date().getFullYear()} БҮРКІТ оқу орталығы</span>
            </div>
            <span aria-hidden="true" className="hidden sm:inline text-stone-300">·</span>
            <a
              href="tel:87476950523"
              className="inline-flex items-center gap-1 font-mono text-stone-600 hover:text-amber-700"
            >
              <Phone className="w-3 h-3 text-amber-600" />
              <span>87476950523</span>
            </a>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <a
              href="https://wa.me/77476950523"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-mono text-stone-600 hover:text-emerald-700"
            >
              <MessageCircle className="w-3 h-3 text-emerald-600" />
              <span>WhatsApp: 87476950523</span>
            </a>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <a
              href="https://instagram.com/burkit_oku_ortalygy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-stone-600 hover:text-amber-700"
            >
              <Instagram className="w-3 h-3 text-amber-600" />
              <span>@burkit_oku_ortalygy</span>
            </a>
            <span aria-hidden="true" className="text-stone-300">·</span>
            <span className="font-medium text-stone-600">Автор: Арайлым Асылханқызы</span>
          </div>
          <div className="flex items-center gap-4">
            {isTeacher && (
              <button
                type="button"
                onClick={() => navigateTeacher('stats')}
                className="hover:text-stone-900 underline underline-offset-4 cursor-pointer"
              >
                JSON-база и экспорт
              </button>
            )}
          </div>
        </div>
      </footer>

      {isTeacher && assignModalStudentId && (
        <AssignHomeworkModal
          students={teacherStudents}
          initialStudentId={assignModalStudentId}
          onAssign={handleAssignHomework}
          onClose={() => setAssignModalStudentId(null)}
        />
      )}
    </div>
  );
}
