import { SessionRecord, Student, TrainerDatabase } from '../types/trainer';

const STORAGE_KEY = 'abacus_tempo_json_db_v1';

function daysAgoIso(days: number, hourOffset = 14): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, (days * 17) % 55, 0, 0);
  return d.toISOString();
}

export const INITIAL_SEED_DATABASE: TrainerDatabase = {
  version: 1,
  updatedAt: new Date().toISOString(),
  activeStudentId: 'stu-amir',
  students: [
    {
      id: 'stu-amir',
      name: 'Амир Касымов',
      group: 'Младшая группа · Уровень 2',
      age: 8,
      targetSpeedSec: 0.7,
      createdAt: daysAgoIso(45, 10),
    },
    {
      id: 'stu-sofia',
      name: 'София Ткаченко',
      group: 'Олимпиадная группа · Уровень 4',
      age: 10,
      targetSpeedSec: 0.3,
      createdAt: daysAgoIso(62, 11),
    },
    {
      id: 'stu-daniyar',
      name: 'Данияр Маратов',
      group: 'Начинающие · Уровень 1',
      age: 7,
      targetSpeedSec: 1.5,
      createdAt: daysAgoIso(20, 15),
    },
    {
      id: 'stu-alina',
      name: 'Алина Русланова',
      group: 'Средняя группа · Уровень 3',
      age: 9,
      targetSpeedSec: 0.5,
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
};

export function loadDatabase(): TrainerDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATABASE));
      return structuredClone(INITIAL_SEED_DATABASE);
    }
    const parsed = JSON.parse(raw) as TrainerDatabase;
    if (!Array.isArray(parsed.students) || !Array.isArray(parsed.sessions)) {
      throw new Error('Invalid JSON structure');
    }
    return parsed;
  } catch {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATABASE));
    return structuredClone(INITIAL_SEED_DATABASE);
  }
}

export function saveDatabase(db: TrainerDatabase): TrainerDatabase {
  const next: TrainerDatabase = {
    ...db,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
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
  return saveDatabase({
    ...db,
    sessions: [record, ...db.sessions],
  });
}

export function addStudentRecord(
  db: TrainerDatabase,
  payload: { name: string; group: string; age?: number; targetSpeedSec: number }
): TrainerDatabase {
  const student: Student = {
    id: `stu-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    name: payload.name.trim(),
    group: payload.group.trim() || 'Общая группа',
    age: payload.age,
    targetSpeedSec: payload.targetSpeedSec,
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
  return {
    version: parsed.version ?? 1,
    updatedAt: new Date().toISOString(),
    activeStudentId: parsed.activeStudentId || parsed.students[0]?.id || '',
    students: parsed.students,
    sessions: parsed.sessions,
  };
}
