export type TrainingMode =
  | 'simple'
  | 'formula5'
  | 'formula10plus'
  | 'formula10minus'
  | 'all_formulas'
  | 'multiplication'
  | 'division'
  | 'crazy'
  | 'flash_anzan'
  | 'mirror_simple'
  | 'mirror_formula5'
  | 'mirror_all'
  | 'tens_simple'
  | 'tens_formula5'
  | 'tens_all';

export type DisplayMode = 'digits' | 'abacus' | 'mixed';

export type DigitCount = 1 | 2 | 3 | 4;

export type AssignmentFormat = 'trainer' | 'worksheet';

export interface TrainingConfig {
  mode: TrainingMode;
  digits: DigitCount;
  speed: number;
  rows: number;
  displayMode: DisplayMode;
  soundEnabled: boolean;
  voiceEnabled: boolean;
}

export interface GeneratedProblem {
  mode: TrainingMode;
  kind: 'sequence' | 'operation';
  sequence: number[];
  operator?: '×' | '÷';
  operands?: [number, number];
  expressionLabel: string;
  correctAnswer: number;
}

export const POINTS_PER_TROPHY = 100;

export interface Teacher {
  id: string;
  name: string;
  login: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface Student {
  id: string;
  teacherId: string;
  name: string;
  login: string;
  passwordSalt: string;
  passwordHash: string;
  group: string;
  age?: number;
  targetSpeedSec: number;
  points: number;
  trophies: number;
  createdAt: string;
}

export interface SessionRecord {
  id: string;
  studentId: string;
  timestamp: string;
  mode: TrainingMode;
  displayMode: DisplayMode;
  digits: DigitCount;
  speed: number;
  rows: number;
  expressionLabel: string;
  sequence: number[];
  correctAnswer: number;
  userAnswer: number;
  isCorrect: boolean;
  responseTimeMs: number;
}

export interface HomeworkAssignment {
  id: string;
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
  dueDate: string; // YYYY-MM-DD
  createdAt: string;
  status: 'pending' | 'completed';
  completedAt?: string;
  latestAttemptId?: string;
}

export interface SolvedExampleDetail {
  index: number;
  expressionLabel: string;
  sequence: number[];
  kind: 'sequence' | 'operation';
  operator?: '×' | '÷';
  userAnswer: number | null;
  correctAnswer: number;
  isCorrect: boolean;
}

export interface HomeworkAttempt {
  id: string;
  assignmentId: string;
  teacherId: string;
  studentId: string;
  format: AssignmentFormat;
  mode: TrainingMode;
  digits: DigitCount;
  rows: number;
  speed: number;
  exampleCount: number;
  completedAt: string;
  durationSec: number;
  totalCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracyPct: number;
  finalScore: number;
  examples: SolvedExampleDetail[];
}

export type AuthSession =
  | { role: 'teacher'; teacherId: string }
  | { role: 'student'; studentId: string; teacherId: string; teacherName?: string }
  | null;

export interface TrainerDatabase {
  version: number;
  updatedAt: string;
  activeStudentId: string;
  teachers: Teacher[];
  students: Student[];
  sessions: SessionRecord[];
  assignments: HomeworkAssignment[];
  attempts: HomeworkAttempt[];
}
