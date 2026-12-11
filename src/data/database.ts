import {
  AssignmentFormat,
  AuthSession,
  DigitCount,
  DisplayMode,
  HomeworkAssignment,
  HomeworkAttempt,
  POINTS_PER_TROPHY,
  SessionRecord,
  Student,
  Teacher,
  TrainerDatabase,
  TrainingMode,
} from '../types/trainer';
import { generateSalt, hashPassword, normalizeLogin, verifyPassword } from '../utils/authCrypto';
import { HomeworkSubmissionPayload, StudentPortalPayload } from '../utils/portalShare';

const STORAGE_KEY = 'abacus_tempo_json_db_v1';
const AUTH_SESSION_KEY = 'burkit_auth_session_v1';

function daysAgoIso(days: number, hourOffset = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, (days * 17) % 55, 0, 0);
  return d.toISOString();
}

function daysFromNowDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const DEFAULT_TEACHER_ID = 'teacher-main';
const OWNER_TEACHER_LOGIN = 'arailym987987';
const OWNER_TEACHER_SALT = 'f021b585f7c475d3';
const OWNER_TEACHER_HASH =
  '2b7a3198250d94a9521d92a7d0dac97b971768886c9bdf486745070cac889d8a';

export const INITIAL_SEED_DATABASE: TrainerDatabase = {
  version: 2,
  updatedAt: new Date().toISOString(),
  activeStudentId: 'stu-amir',
  teachers: [
    {
      id: DEFAULT_TEACHER_ID,
      name: 'Арайлым Асылханқызы',
      login: OWNER_TEACHER_LOGIN,
      passwordSalt: OWNER_TEACHER_SALT,
      passwordHash: OWNER_TEACHER_HASH,
      createdAt: daysAgoIso(65, 9),
    },
  ],
  students: [
    {
      id: 'stu-amir',
      teacherId: DEFAULT_TEACHER_ID,
      name: 'Амир Касымов',
      login: 'amir',
      passwordSalt: '',
      passwordHash: '',
      group: 'Младшая группа · Уровень 2',
      age: 8,
      targetSpeedSec: 0.7,
      points: 9,
      trophies: 0,
      createdAt: daysAgoIso(45, 10),
    },
    {
      id: 'stu-sofia',
      teacherId: DEFAULT_TEACHER_ID,
      name: 'София Ткаченко',
      login: 'sofia',
      passwordSalt: '',
      passwordHash: '',
      group: 'Олимпиадная группа · Уровень 4',
      age: 10,
      targetSpeedSec: 0.3,
      points: 4,
      trophies: 0,
      createdAt: daysAgoIso(62, 11),
    },
    {
      id: 'stu-daniyar',
      teacherId: DEFAULT_TEACHER_ID,
      name: 'Данияр Маратов',
      login: 'daniyar',
      passwordSalt: '',
      passwordHash: '',
      group: 'Начинающие · Уровень 1',
      age: 7,
      targetSpeedSec: 1.5,
      points: 1,
      trophies: 0,
      createdAt: daysAgoIso(20, 15),
    },
    {
      id: 'stu-alina',
      teacherId: DEFAULT_TEACHER_ID,
      name: 'Алина Русланова',
      login: 'alina',
      passwordSalt: '',
      passwordHash: '',
      group: 'Средняя группа · Уровень 3',
      age: 9,
      targetSpeedSec: 0.5,
      points: 1,
      trophies: 0,
      createdAt: daysAgoIso(34, 16),
    },
  ],
  sessions: [
    {
      id: 'ses-101',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(6, 15),
      mode: 'simple',
      displayMode: 'digits',
      digits: 1,
      speed: 1.0,
      rows: 5,
      expressionLabel: '4 + 5 − 3 + 2 − 6',
      sequence: [4, 5, -3, 2, -6],
      correctAnswer: 2,
      userAnswer: 2,
      isCorrect: true,
      responseTimeMs: 2450,
    },
    {
      id: 'ses-102',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(5, 16),
      mode: 'formula5',
      displayMode: 'digits',
      digits: 1,
      speed: 0.9,
      rows: 6,
      expressionLabel: '3 + 4 − 2 + 4 − 5 + 3',
      sequence: [3, 4, -2, 4, -5, 3],
      correctAnswer: 7,
      userAnswer: 6,
      isCorrect: false,
      responseTimeMs: 3120,
    },
    {
      id: 'ses-103',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(4, 15),
      mode: 'formula5',
      displayMode: 'abacus',
      digits: 1,
      speed: 0.8,
      rows: 6,
      expressionLabel: '2 + 3 + 4 − 5 + 2 − 1',
      sequence: [2, 3, 4, -5, 2, -1],
      correctAnswer: 5,
      userAnswer: 5,
      isCorrect: true,
      responseTimeMs: 2100,
    },
    {
      id: 'ses-104',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(3, 17),
      mode: 'formula10plus',
      displayMode: 'digits',
      digits: 2,
      speed: 1.0,
      rows: 5,
      expressionLabel: '14 + 28 + 19 − 11 + 25',
      sequence: [14, 28, 19, -11, 25],
      correctAnswer: 75,
      userAnswer: 75,
      isCorrect: true,
      responseTimeMs: 3600,
    },
    {
      id: 'ses-105',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(2, 16),
      mode: 'formula5',
      displayMode: 'digits',
      digits: 2,
      speed: 0.7,
      rows: 7,
      expressionLabel: '23 + 14 − 12 + 34 − 25 + 11 − 13',
      sequence: [23, 14, -12, 34, -25, 11, -13],
      correctAnswer: 32,
      userAnswer: 32,
      isCorrect: true,
      responseTimeMs: 2790,
    },
    {
      id: 'ses-106',
      studentId: 'stu-amir',
      timestamp: daysAgoIso(1, 14),
      mode: 'flash_anzan',
      displayMode: 'digits',
      digits: 1,
      speed: 0.5,
      rows: 8,
      expressionLabel: '6 + 3 − 4 + 7 − 2 + 5 − 8 + 4',
      sequence: [6, 3, -4, 7, -2, 5, -8, 4],
      correctAnswer: 11,
      userAnswer: 11,
      isCorrect: true,
      responseTimeMs: 1840,
    },
    {
      id: 'ses-201',
      studentId: 'stu-sofia',
      timestamp: daysAgoIso(5, 11),
      mode: 'flash_anzan',
      displayMode: 'digits',
      digits: 2,
      speed: 0.3,
      rows: 10,
      expressionLabel: '24 + 18 − 13 + 47 − 29 + 15 + 32 − 16 + 21 − 14',
      sequence: [24, 18, -13, 47, -29, 15, 32, -16, 21, -14],
      correctAnswer: 85,
      userAnswer: 85,
      isCorrect: true,
      responseTimeMs: 1520,
    },
    {
      id: 'ses-202',
      studentId: 'stu-sofia',
      timestamp: daysAgoIso(4, 12),
      mode: 'multiplication',
      displayMode: 'digits',
      digits: 3,
      speed: 1.0,
      rows: 5,
      expressionLabel: '348 × 7',
      sequence: [348, 7],
      correctAnswer: 2436,
      userAnswer: 2436,
      isCorrect: true,
      responseTimeMs: 4100,
    },
    {
      id: 'ses-203',
      studentId: 'stu-sofia',
      timestamp: daysAgoIso(2, 11),
      mode: 'crazy',
      displayMode: 'mixed',
      digits: 2,
      speed: 0.3,
      rows: 12,
      expressionLabel: '56 − 28 + 43 − 19 + 64 − 37 + 15 + 22 − 48 + 31 − 12 + 27',
      sequence: [56, -28, 43, -19, 64, -37, 15, 22, -48, 31, -12, 27],
      correctAnswer: 114,
      userAnswer: 114,
      isCorrect: true,
      responseTimeMs: 1960,
    },
    {
      id: 'ses-204',
      studentId: 'stu-sofia',
      timestamp: daysAgoIso(1, 10),
      mode: 'division',
      displayMode: 'digits',
      digits: 3,
      speed: 1.0,
      rows: 5,
      expressionLabel: '864 ÷ 9',
      sequence: [864, 9],
      correctAnswer: 96,
      userAnswer: 96,
      isCorrect: true,
      responseTimeMs: 2890,
    },
    {
      id: 'ses-301',
      studentId: 'stu-daniyar',
      timestamp: daysAgoIso(4, 14),
      mode: 'simple',
      displayMode: 'abacus',
      digits: 1,
      speed: 2.0,
      rows: 4,
      expressionLabel: '2 + 5 − 1 + 3',
      sequence: [2, 5, -1, 3],
      correctAnswer: 9,
      userAnswer: 9,
      isCorrect: true,
      responseTimeMs: 3200,
    },
    {
      id: 'ses-302',
      studentId: 'stu-daniyar',
      timestamp: daysAgoIso(3, 14),
      mode: 'simple',
      displayMode: 'digits',
      digits: 1,
      speed: 1.5,
      rows: 5,
      expressionLabel: '3 + 1 + 5 − 4 + 2',
      sequence: [3, 1, 5, -4, 2],
      correctAnswer: 7,
      userAnswer: 8,
      isCorrect: false,
      responseTimeMs: 3850,
    },
    {
      id: 'ses-303',
      studentId: 'stu-daniyar',
      timestamp: daysAgoIso(1, 16),
      mode: 'simple',
      displayMode: 'digits',
      digits: 1,
      speed: 1.5,
      rows: 5,
      expressionLabel: '6 + 3 − 5 + 4 − 2',
      sequence: [6, 3, -5, 4, -2],
      correctAnswer: 6,
      userAnswer: 6,
      isCorrect: true,
      responseTimeMs: 2650,
    },
    {
      id: 'ses-401',
      studentId: 'stu-alina',
      timestamp: daysAgoIso(3, 13),
      mode: 'formula10minus',
      displayMode: 'digits',
      digits: 2,
      speed: 0.6,
      rows: 6,
      expressionLabel: '42 − 17 + 28 − 19 + 14 − 25',
      sequence: [42, -17, 28, -19, 14, -25],
      correctAnswer: 23,
      userAnswer: 23,
      isCorrect: true,
      responseTimeMs: 2510,
    },
    {
      id: 'ses-402',
      studentId: 'stu-alina',
      timestamp: daysAgoIso(2, 13),
      mode: 'all_formulas',
      displayMode: 'digits',
      digits: 2,
      speed: 0.5,
      rows: 8,
      expressionLabel: '35 + 17 − 24 + 19 − 18 + 26 − 13 + 11',
      sequence: [35, 17, -24, 19, -18, 26, -13, 11],
      correctAnswer: 53,
      userAnswer: 54,
      isCorrect: false,
      responseTimeMs: 2940,
    },
    {
      id: 'ses-403',
      studentId: 'stu-alina',
      timestamp: daysAgoIso(1, 15),
      mode: 'all_formulas',
      displayMode: 'digits',
      digits: 2,
      speed: 0.5,
      rows: 8,
      expressionLabel: '28 + 15 − 19 + 34 − 16 + 22 − 18 + 14',
      sequence: [28, 15, -19, 34, -16, 22, -18, 14],
      correctAnswer: 60,
      userAnswer: 60,
      isCorrect: true,
      responseTimeMs: 2280,
    },
  ],
  assignments: [
    {
      id: 'hw-101',
      teacherId: DEFAULT_TEACHER_ID,
      studentId: 'stu-amir',
      title: 'Разминка по Формуле 5 (письменно)',
      mode: 'formula5',
      digits: 1,
      rows: 4,
      speed: 1.0,
      displayMode: 'digits',
      exampleCount: 5,
      format: 'worksheet',
      dueDate: daysFromNowDate(-1),
      createdAt: daysAgoIso(3, 10),
      status: 'completed',
      completedAt: daysAgoIso(2, 18),
      latestAttemptId: 'att-101',
    },
    {
      id: 'hw-102',
      teacherId: DEFAULT_TEACHER_ID,
      studentId: 'stu-amir',
      title: 'Простые примеры на скорость',
      mode: 'simple',
      digits: 1,
      rows: 5,
      speed: 0.8,
      displayMode: 'digits',
      exampleCount: 5,
      format: 'trainer',
      dueDate: daysFromNowDate(2),
      createdAt: daysAgoIso(1, 11),
      status: 'pending',
    },
    {
      id: 'hw-201',
      teacherId: DEFAULT_TEACHER_ID,
      studentId: 'stu-sofia',
      title: 'Двузначные на все формулы',
      mode: 'all_formulas',
      digits: 2,
      rows: 6,
      speed: 0.5,
      displayMode: 'digits',
      exampleCount: 10,
      format: 'trainer',
      dueDate: daysFromNowDate(3),
      createdAt: daysAgoIso(1, 12),
      status: 'pending',
    },
  ],
  attempts: [
    {
      id: 'att-101',
      assignmentId: 'hw-101',
      teacherId: DEFAULT_TEACHER_ID,
      studentId: 'stu-amir',
      format: 'worksheet',
      mode: 'formula5',
      digits: 1,
      rows: 4,
      speed: 1.0,
      exampleCount: 5,
      completedAt: daysAgoIso(2, 18),
      durationSec: 74,
      totalCount: 5,
      correctCount: 4,
      wrongCount: 1,
      skippedCount: 0,
      accuracyPct: 80,
      finalScore: 2,
      examples: [
        {
          index: 1,
          expressionLabel: '2 + 4 − 3 + 5',
          sequence: [2, 4, -3, 5],
          kind: 'sequence',
          userAnswer: 8,
          correctAnswer: 8,
          isCorrect: true,
        },
        {
          index: 2,
          expressionLabel: '4 + 3 − 5 + 4',
          sequence: [4, 3, -5, 4],
          kind: 'sequence',
          userAnswer: 6,
          correctAnswer: 6,
          isCorrect: true,
        },
        {
          index: 3,
          expressionLabel: '7 − 4 + 3 − 5',
          sequence: [7, -4, 3, -5],
          kind: 'sequence',
          userAnswer: 2,
          correctAnswer: 1,
          isCorrect: false,
        },
        {
          index: 4,
          expressionLabel: '3 + 4 − 2 + 3',
          sequence: [3, 4, -2, 3],
          kind: 'sequence',
          userAnswer: 8,
          correctAnswer: 8,
          isCorrect: true,
        },
        {
          index: 5,
          expressionLabel: '6 − 3 + 4 − 2',
          sequence: [6, -3, 4, -2],
          kind: 'sequence',
          userAnswer: 5,
          correctAnswer: 5,
          isCorrect: true,
        },
      ],
    },
  ],
};

function normalizeStudents(
  students: Partial<Student>[],
  sessions: SessionRecord[]
): Student[] {
  return students.map((stu, idx) => {
    const stuSessionsChronological = sessions
      .filter((s) => s.studentId === stu.id)
      .slice()
      .reverse();
    const derivedPoints = stuSessionsChronological.reduce(
      (acc, s) => (s.isCorrect ? acc + 1 : Math.max(0, acc - 2)),
      0
    );
    const points = typeof stu.points === 'number' ? Math.max(0, stu.points) : derivedPoints;
    const trophies =
      typeof stu.trophies === 'number'
        ? stu.trophies
        : Math.floor(points / POINTS_PER_TROPHY);
    const fallbackLogin =
      stu.login && stu.login.trim()
        ? normalizeLogin(stu.login)
        : `student${idx + 1}`;
    return {
      id: stu.id || `stu-${idx + 1}`,
      teacherId: stu.teacherId || DEFAULT_TEACHER_ID,
      name: stu.name || `Ученик ${idx + 1}`,
      login: fallbackLogin,
      passwordSalt: stu.passwordSalt || '',
      passwordHash: stu.passwordHash || '',
      group: stu.group || 'Общая группа',
      age: stu.age,
      targetSpeedSec: stu.targetSpeedSec ?? 1.0,
      points,
      trophies,
      createdAt: stu.createdAt || new Date().toISOString(),
    };
  });
}

function normalizeDatabase(raw: Partial<TrainerDatabase>): TrainerDatabase {
  const sessions = Array.isArray(raw.sessions) ? raw.sessions : [];
  const rawStudents = Array.isArray(raw.students) ? raw.students : [];
  const teachers: Teacher[] =
    Array.isArray(raw.teachers) && raw.teachers.length > 0
      ? raw.teachers.map((t, idx) => {
          const isLegacyOwner =
            t.id === DEFAULT_TEACHER_ID && (!t.passwordHash || t.login === 'arailym');
          return {
            id: t.id || `teacher-${idx + 1}`,
            name: t.name || 'Преподаватель',
            login: isLegacyOwner
              ? OWNER_TEACHER_LOGIN
              : normalizeLogin(t.login || `teacher${idx + 1}`),
            passwordSalt: isLegacyOwner ? OWNER_TEACHER_SALT : t.passwordSalt || '',
            passwordHash: isLegacyOwner ? OWNER_TEACHER_HASH : t.passwordHash || '',
            createdAt: t.createdAt || new Date().toISOString(),
          };
        })
      : structuredClone(INITIAL_SEED_DATABASE.teachers);

  const students = normalizeStudents(rawStudents, sessions);
  const assignments = Array.isArray(raw.assignments) ? raw.assignments : [];
  const attempts = Array.isArray(raw.attempts) ? raw.attempts : [];

  return {
    version: 2,
    updatedAt: raw.updatedAt || new Date().toISOString(),
    activeStudentId: raw.activeStudentId || students[0]?.id || '',
    teachers,
    students,
    sessions,
    assignments,
    attempts,
  };
}

export function loadDatabase(): TrainerDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = structuredClone(INITIAL_SEED_DATABASE);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    const parsed = JSON.parse(raw) as Partial<TrainerDatabase>;
    if (!Array.isArray(parsed.students) || !Array.isArray(parsed.sessions)) {
      throw new Error('Invalid JSON structure');
    }
    const normalized = normalizeDatabase(parsed);
    return normalized;
  } catch {
    const fresh = structuredClone(INITIAL_SEED_DATABASE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
}

export function saveDatabase(db: TrainerDatabase): TrainerDatabase {
  const next: TrainerDatabase = {
    ...db,
    version: 2,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function loadAuthSession(): AuthSession {
  try {
    const raw = localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed || typeof parsed !== 'object' || !('role' in parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveAuthSession(session: AuthSession): void {
  if (!session) {
    localStorage.removeItem(AUTH_SESSION_KEY);
  } else {
    localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
  }
}

export async function claimStarterTeacherPassword(
  db: TrainerDatabase,
  params: { name: string; login: string; password: string }
): Promise<{ db: TrainerDatabase; teacher: Teacher }> {
  const cleanLogin = normalizeLogin(params.login);
  const existingConflict = db.teachers.find(
    (t) => t.id !== DEFAULT_TEACHER_ID && t.login === cleanLogin
  );
  if (existingConflict) {
    throw new Error('Преподаватель с таким логином уже существует.');
  }

  const salt = generateSalt();
  const hash = await hashPassword(params.password, salt);

  let updatedTeacher: Teacher | null = null;
  const teachers = db.teachers.map((t) => {
    if (t.id !== DEFAULT_TEACHER_ID) return t;
    updatedTeacher = {
      ...t,
      name: params.name.trim() || t.name,
      login: cleanLogin || t.login,
      passwordSalt: salt,
      passwordHash: hash,
    };
    return updatedTeacher;
  });

  if (!updatedTeacher) {
    updatedTeacher = {
      id: DEFAULT_TEACHER_ID,
      name: params.name.trim() || 'Преподаватель',
      login: cleanLogin || 'teacher',
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    teachers.push(updatedTeacher);
  }

  return {
    db: saveDatabase({ ...db, teachers }),
    teacher: updatedTeacher,
  };
}

export async function registerTeacherAccount(
  db: TrainerDatabase,
  params: { name: string; login: string; password: string }
): Promise<{ db: TrainerDatabase; teacher: Teacher }> {
  const cleanLogin = normalizeLogin(params.login);
  if (!cleanLogin) {
    throw new Error('Укажите логин преподавателя.');
  }
  if (params.password.length < 4) {
    throw new Error('Пароль должен содержать минимум 4 символа.');
  }
  if (db.teachers.some((t) => t.login === cleanLogin)) {
    throw new Error('Преподаватель с таким логином уже зарегистрирован.');
  }

  const salt = generateSalt();
  const hash = await hashPassword(params.password, salt);
  const teacher: Teacher = {
    id: `teacher-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: params.name.trim(),
    login: cleanLogin,
    passwordSalt: salt,
    passwordHash: hash,
    createdAt: new Date().toISOString(),
  };

  return {
    db: saveDatabase({
      ...db,
      teachers: [...db.teachers, teacher],
    }),
    teacher,
  };
}

export async function authenticateTeacher(
  db: TrainerDatabase,
  login: string,
  password: string
): Promise<Teacher | null> {
  const cleanLogin = normalizeLogin(login);
  const teacher = db.teachers.find((t) => t.login === cleanLogin);
  if (!teacher || !teacher.passwordHash) return null;
  const ok = await verifyPassword(password, teacher.passwordSalt, teacher.passwordHash);
  return ok ? teacher : null;
}

export async function authenticateStudent(
  db: TrainerDatabase,
  login: string,
  password: string
): Promise<Student | null> {
  const cleanLogin = normalizeLogin(login);
  const student = db.students.find((s) => s.login === cleanLogin);
  if (!student || !student.passwordHash) return null;
  const ok = await verifyPassword(password, student.passwordSalt, student.passwordHash);
  return ok ? student : null;
}

export async function addStudentWithCredentials(
  db: TrainerDatabase,
  payload: {
    teacherId: string;
    name: string;
    login: string;
    password: string;
    group?: string;
    age?: number;
    targetSpeedSec?: number;
  }
): Promise<{ db: TrainerDatabase; student: Student }> {
  const cleanLogin = normalizeLogin(payload.login);
  if (!payload.name.trim()) {
    throw new Error('Введите имя и фамилию ученика.');
  }
  if (!cleanLogin) {
    throw new Error('Введите логин ученика.');
  }
  if (payload.password.length < 3) {
    throw new Error('Пароль ученика должен содержать минимум 3 символа.');
  }
  if (db.students.some((s) => s.login === cleanLogin)) {
    throw new Error('Ученик с таким логином уже существует. Выберите другой логин.');
  }

  const salt = generateSalt();
  const hash = await hashPassword(payload.password, salt);

  const student: Student = {
    id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    teacherId: payload.teacherId,
    name: payload.name.trim(),
    login: cleanLogin,
    passwordSalt: salt,
    passwordHash: hash,
    group: payload.group?.trim() || 'Ученик центра',
    age: payload.age,
    targetSpeedSec: payload.targetSpeedSec ?? 1.0,
    points: 0,
    trophies: 0,
    createdAt: new Date().toISOString(),
  };

  return {
    db: saveDatabase({
      ...db,
      activeStudentId: student.id,
      students: [...db.students, student],
    }),
    student,
  };
}

export async function updateStudentPassword(
  db: TrainerDatabase,
  studentId: string,
  newPassword: string,
  newLogin?: string
): Promise<TrainerDatabase> {
  if (newPassword.length < 3) {
    throw new Error('Пароль должен содержать минимум 3 символа.');
  }
  const cleanLogin = newLogin ? normalizeLogin(newLogin) : undefined;
  if (
    cleanLogin &&
    db.students.some((s) => s.id !== studentId && s.login === cleanLogin)
  ) {
    throw new Error('Этот логин уже занят другим учеником.');
  }
  const salt = generateSalt();
  const hash = await hashPassword(newPassword, salt);
  return saveDatabase({
    ...db,
    students: db.students.map((s) =>
      s.id === studentId
        ? {
            ...s,
            login: cleanLogin || s.login,
            passwordSalt: salt,
            passwordHash: hash,
          }
        : s
    ),
  });
}

export function addAssignmentRecord(
  db: TrainerDatabase,
  payload: {
    teacherId: string;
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
  }
): { db: TrainerDatabase; assignment: HomeworkAssignment } {
  const assignment: HomeworkAssignment = {
    id: `hw-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    teacherId: payload.teacherId,
    studentId: payload.studentId,
    title: payload.title.trim(),
    mode: payload.mode,
    digits: payload.digits,
    rows: payload.rows,
    speed: payload.speed,
    displayMode: payload.displayMode,
    exampleCount: payload.exampleCount,
    format: payload.format,
    dueDate: payload.dueDate,
    createdAt: new Date().toISOString(),
    status: 'pending',
  };

  return {
    db: saveDatabase({
      ...db,
      assignments: [assignment, ...db.assignments],
    }),
    assignment,
  };
}

export function deleteAssignmentRecord(
  db: TrainerDatabase,
  assignmentId: string
): TrainerDatabase {
  return saveDatabase({
    ...db,
    assignments: db.assignments.filter((a) => a.id !== assignmentId),
    attempts: db.attempts.filter((at) => at.assignmentId !== assignmentId),
  });
}

export function recordHomeworkAttempt(
  db: TrainerDatabase,
  attemptInput: Omit<HomeworkAttempt, 'id' | 'completedAt'>
): { db: TrainerDatabase; attempt: HomeworkAttempt } {
  const completedAt = new Date().toISOString();
  const attempt: HomeworkAttempt = {
    ...attemptInput,
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    completedAt,
  };

  const assignments = db.assignments.map((a) =>
    a.id === attempt.assignmentId
      ? {
          ...a,
          status: 'completed' as const,
          completedAt,
          latestAttemptId: attempt.id,
        }
      : a
  );

  const students = db.students.map((stu) => {
    if (stu.id !== attempt.studentId) return stu;
    const nextPoints = Math.max(0, (stu.points ?? 0) + attempt.finalScore);
    const nextTrophies = Math.floor(nextPoints / POINTS_PER_TROPHY);
    return {
      ...stu,
      points: nextPoints,
      trophies: nextTrophies,
    };
  });

  return {
    db: saveDatabase({
      ...db,
      students,
      assignments,
      attempts: [attempt, ...db.attempts],
    }),
    attempt,
  };
}

/** Merge a portable student portal link (?portal=...) on the student's phone/device */
export function mergeStudentPortalPayload(
  db: TrainerDatabase,
  payload: StudentPortalPayload
): TrainerDatabase {
  const incomingStu = payload.student;
  const teacherExists = db.teachers.some((t) => t.id === incomingStu.teacherId);
  const teachers = teacherExists
    ? db.teachers
    : [
        ...db.teachers,
        {
          id: incomingStu.teacherId,
          name: payload.teacherName || 'Преподаватель',
          login: `teacher_${incomingStu.teacherId.slice(-4)}`,
          passwordSalt: '',
          passwordHash: '',
          createdAt: new Date().toISOString(),
        },
      ];

  const existingStuIdx = db.students.findIndex((s) => s.id === incomingStu.id);
  const students = [...db.students];
  if (existingStuIdx >= 0) {
    students[existingStuIdx] = {
      ...students[existingStuIdx],
      name: incomingStu.name,
      login: incomingStu.login,
      passwordSalt: incomingStu.passwordSalt,
      passwordHash: incomingStu.passwordHash,
      points: Math.max(students[existingStuIdx].points, incomingStu.points),
      trophies: Math.max(students[existingStuIdx].trophies, incomingStu.trophies),
    };
  } else {
    students.push(incomingStu);
  }

  // Merge incoming assignments without overwriting locally completed ones
  const existingById = new Map(db.assignments.map((a) => [a.id, a]));
  for (const inc of payload.assignments) {
    const cur = existingById.get(inc.id);
    if (!cur) {
      existingById.set(inc.id, inc);
    } else if (cur.status !== 'completed' && inc.status === 'completed') {
      existingById.set(inc.id, inc);
    }
  }

  return saveDatabase({
    ...db,
    teachers,
    students,
    assignments: Array.from(existingById.values()),
  });
}

/** Merge a student's ?hwres= submission link into the teacher's JSON database */
export function mergeHomeworkSubmissionPayload(
  db: TrainerDatabase,
  payload: HomeworkSubmissionPayload
): { db: TrainerDatabase; merged: boolean; alreadyExists: boolean } {
  const { attempt } = payload;
  const alreadyExists = db.attempts.some((a) => a.id === attempt.id);
  if (alreadyExists) {
    return { db, merged: false, alreadyExists: true };
  }

  const assignments = db.assignments.map((a) =>
    a.id === attempt.assignmentId
      ? {
          ...a,
          status: 'completed' as const,
          completedAt: attempt.completedAt,
          latestAttemptId: attempt.id,
        }
      : a
  );

  const students = db.students.map((stu) => {
    if (stu.id !== attempt.studentId) return stu;
    const nextPoints = Math.max(0, (stu.points ?? 0) + attempt.finalScore);
    return {
      ...stu,
      points: nextPoints,
      trophies: Math.floor(nextPoints / POINTS_PER_TROPHY),
    };
  });

  return {
    db: saveDatabase({
      ...db,
      students,
      assignments,
      attempts: [attempt, ...db.attempts],
    }),
    merged: true,
    alreadyExists: false,
  };
}

export function addSessionRecord(
  db: TrainerDatabase,
  session: Omit<SessionRecord, 'id' | 'timestamp'>
): TrainerDatabase {
  const record: SessionRecord = {
    ...session,
    id: `ses-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  const updatedStudents = db.students.map((stu) => {
    if (stu.id !== session.studentId) return stu;
    const currentPoints = stu.points ?? 0;
    const nextPoints = session.isCorrect
      ? currentPoints + 1
      : Math.max(0, currentPoints - 2);
    const nextTrophies = Math.floor(nextPoints / POINTS_PER_TROPHY);
    return {
      ...stu,
      points: nextPoints,
      trophies: nextTrophies,
    };
  });
  return saveDatabase({
    ...db,
    students: updatedStudents,
    sessions: [record, ...db.sessions],
  });
}

export function applyWorksheetScore(
  db: TrainerDatabase,
  studentId: string,
  netPointsDelta: number
): TrainerDatabase {
  const updatedStudents = db.students.map((stu) => {
    if (stu.id !== studentId) return stu;
    const nextPoints = Math.max(0, (stu.points ?? 0) + netPointsDelta);
    const nextTrophies = Math.floor(nextPoints / POINTS_PER_TROPHY);
    return {
      ...stu,
      points: nextPoints,
      trophies: nextTrophies,
    };
  });
  return saveDatabase({
    ...db,
    students: updatedStudents,
  });
}

export function addStudentRecord(
  db: TrainerDatabase,
  payload: {
    teacherId?: string;
    name: string;
    group: string;
    age?: number;
    targetSpeedSec: number;
  }
): TrainerDatabase {
  const loginBase = normalizeLogin(payload.name).slice(0, 12) || 'student';
  const suffix = Math.random().toString(36).slice(2, 5);
  const student: Student = {
    id: `stu-${Date.now()}-${suffix}`,
    teacherId: payload.teacherId || db.teachers[0]?.id || DEFAULT_TEACHER_ID,
    name: payload.name.trim(),
    login: `${loginBase}_${suffix}`,
    passwordSalt: '',
    passwordHash: '',
    group: payload.group.trim() || 'Общая группа',
    age: payload.age,
    targetSpeedSec: payload.targetSpeedSec,
    points: 0,
    trophies: 0,
    createdAt: new Date().toISOString(),
  };
  return saveDatabase({
    ...db,
    activeStudentId: student.id,
    students: [...db.students, student],
  });
}

export function removeStudentRecord(db: TrainerDatabase, studentId: string): TrainerDatabase {
  const remaining = db.students.filter((s) => s.id !== studentId);
  const nextActive =
    db.activeStudentId === studentId ? remaining[0]?.id ?? '' : db.activeStudentId;
  return saveDatabase({
    ...db,
    activeStudentId: nextActive,
    students: remaining,
    sessions: db.sessions.filter((s) => s.studentId !== studentId),
    assignments: db.assignments.filter((a) => a.studentId !== studentId),
    attempts: db.attempts.filter((at) => at.studentId !== studentId),
  });
}

export function resetDatabaseToSeed(): TrainerDatabase {
  const fresh = structuredClone(INITIAL_SEED_DATABASE);
  fresh.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
  return fresh;
}

export function validateImportedDatabase(rawText: string): TrainerDatabase {
  const parsed = JSON.parse(rawText) as Partial<TrainerDatabase>;
  if (
    !parsed ||
    !Array.isArray(parsed.students) ||
    !Array.isArray(parsed.sessions)
  ) {
    throw new Error('Файл должен содержать массивы "students" и "sessions".');
  }
  for (const stu of parsed.students) {
    if (!stu.id || !stu.name) {
      throw new Error('Каждая запись ученика должна содержать поля "id" и "name".');
    }
  }
  for (const ses of parsed.sessions) {
    if (!ses.id || !ses.studentId || typeof ses.correctAnswer !== 'number') {
      throw new Error('Некорректный формат записи занятия в массиве "sessions".');
    }
  }
  return normalizeDatabase({
    ...parsed,
    updatedAt: new Date().toISOString(),
  });
}
