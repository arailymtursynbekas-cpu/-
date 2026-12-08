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

export interface Student {
  id: string;
  name: string;
  group: string;
  age?: number;
  targetSpeedSec: number;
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

export interface TrainerDatabase {
  version: number;
  updatedAt: string;
  activeStudentId: string;
  students: Student[];
  sessions: SessionRecord[];
}
