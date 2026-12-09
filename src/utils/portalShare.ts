import {
  AssignmentFormat,
  DigitCount,
  DisplayMode,
  HomeworkAssignment,
  HomeworkAttempt,
  SolvedExampleDetail,
  Student,
  TrainingMode,
} from '../types/trainer';
import { getModeMeta } from './mathEngine';

export interface StudentPortalPayload {
  v: 1;
  student: Student;
  teacherName: string;
  assignments: HomeworkAssignment[];
}

export interface HomeworkSubmissionPayload {
  v: 1;
  studentName: string;
  attempt: HomeworkAttempt;
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function buildStudentPortalUrl(
  student: Student,
  teacherName: string,
  studentAssignments: HomeworkAssignment[]
): string {
  const compact = {
    v: 1,
    tn: teacherName,
    s: [
      student.id,
      student.teacherId,
      student.name,
      student.login,
      student.passwordSalt,
      student.passwordHash,
      student.group,
      student.targetSpeedSec,
      student.points,
      student.trophies,
      student.createdAt,
    ],
    a: studentAssignments.map((a) => [
      a.id,
      a.title,
      a.mode,
      a.digits,
      a.rows,
      a.speed,
      a.displayMode,
      a.exampleCount,
      a.format,
      a.dueDate,
      a.createdAt,
      a.status === 'completed' ? 1 : 0,
      a.completedAt ?? '',
      a.latestAttemptId ?? '',
    ]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  const token = toBase64Url(bytes);
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${base}?portal=${encodeURIComponent(token)}`;
}

export function decodeStudentPortalToken(token: string): StudentPortalPayload | null {
  try {
    const bytes = fromBase64Url(token.trim());
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as {
      v: number;
      tn: string;
      s: [
        string,
        string,
        string,
        string,
        string,
        string,
        string,
        number,
        number,
        number,
        string,
      ];
      a: Array<
        [
          string,
          string,
          TrainingMode,
          DigitCount,
          number,
          number,
          DisplayMode,
          number,
          AssignmentFormat,
          string,
          string,
          number,
          string,
          string,
        ]
      >;
    };
    if (!raw || !Array.isArray(raw.s) || !Array.isArray(raw.a)) return null;

    const [
      id,
      teacherId,
      name,
      login,
      passwordSalt,
      passwordHash,
      group,
      targetSpeedSec,
      points,
      trophies,
      createdAt,
    ] = raw.s;

    const student: Student = {
      id,
      teacherId,
      name,
      login,
      passwordSalt,
      passwordHash,
      group,
      targetSpeedSec,
      points,
      trophies,
      createdAt,
    };

    const assignments: HomeworkAssignment[] = raw.a.map(
      ([
        aid,
        title,
        mode,
        digits,
        rows,
        speed,
        displayMode,
        exampleCount,
        format,
        dueDate,
        aCreatedAt,
        statusNum,
        completedAt,
        latestAttemptId,
      ]) => {
        getModeMeta(mode);
        return {
          id: aid,
          teacherId,
          studentId: id,
          title,
          mode,
          digits,
          rows,
          speed,
          displayMode,
          exampleCount,
          format,
          dueDate,
          createdAt: aCreatedAt,
          status: statusNum === 1 ? 'completed' : 'pending',
          completedAt: completedAt || undefined,
          latestAttemptId: latestAttemptId || undefined,
        };
      }
    );

    return {
      v: 1,
      student,
      teacherName: raw.tn || 'Преподаватель',
      assignments,
    };
  } catch {
    return null;
  }
}

export function buildHomeworkSubmissionUrl(
  studentName: string,
  attempt: HomeworkAttempt
): string {
  const compact = {
    v: 1,
    sn: studentName,
    at: [
      attempt.id,
      attempt.assignmentId,
      attempt.teacherId,
      attempt.studentId,
      attempt.format,
      attempt.mode,
      attempt.digits,
      attempt.rows,
      attempt.speed,
      attempt.exampleCount,
      attempt.completedAt,
      attempt.durationSec,
      attempt.totalCount,
      attempt.correctCount,
      attempt.wrongCount,
      attempt.skippedCount,
      attempt.accuracyPct,
      attempt.finalScore,
    ],
    ex: attempt.examples.map((ex) => [
      ex.index,
      ex.expressionLabel,
      ex.sequence,
      ex.kind === 'sequence' ? 's' : 'o',
      ex.operator ?? '',
      ex.userAnswer,
      ex.correctAnswer,
      ex.isCorrect ? 1 : 0,
    ]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  const token = toBase64Url(bytes);
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${base}?hwres=${encodeURIComponent(token)}`;
}

export function decodeHomeworkSubmissionInput(
  rawUrlOrToken: string
): HomeworkSubmissionPayload | null {
  try {
    let token = rawUrlOrToken.trim();
    if (token.includes('hwres=')) {
      const idx = token.indexOf('hwres=');
      const after = token.slice(idx + 6).split('&')[0];
      token = decodeURIComponent(after);
    }
    const bytes = fromBase64Url(token);
    const raw = JSON.parse(new TextDecoder().decode(bytes)) as {
      v: number;
      sn: string;
      at: [
        string,
        string,
        string,
        string,
        AssignmentFormat,
        TrainingMode,
        DigitCount,
        number,
        number,
        number,
        string,
        number,
        number,
        number,
        number,
        number,
        number,
        number,
      ];
      ex: Array<[number, string, number[], 's' | 'o', string, number | null, number, number]>;
    };
    if (!raw || !Array.isArray(raw.at) || !Array.isArray(raw.ex)) return null;

    const [
      id,
      assignmentId,
      teacherId,
      studentId,
      format,
      mode,
      digits,
      rows,
      speed,
      exampleCount,
      completedAt,
      durationSec,
      totalCount,
      correctCount,
      wrongCount,
      skippedCount,
      accuracyPct,
      finalScore,
    ] = raw.at;

    getModeMeta(mode);

    const examples: SolvedExampleDetail[] = raw.ex.map(
      ([index, expressionLabel, sequence, kind, op, userAnswer, correctAnswer, okNum]) => ({
        index,
        expressionLabel,
        sequence,
        kind: kind === 's' ? 'sequence' : 'operation',
        operator: op === '×' || op === '÷' ? op : undefined,
        userAnswer,
        correctAnswer,
        isCorrect: okNum === 1,
      })
    );

    return {
      v: 1,
      studentName: raw.sn || 'Ученик',
      attempt: {
        id,
        assignmentId,
        teacherId,
        studentId,
        format,
        mode,
        digits,
        rows,
        speed,
        exampleCount,
        completedAt,
        durationSec,
        totalCount,
        correctCount,
        wrongCount,
        skippedCount,
        accuracyPct,
        finalScore,
        examples,
      },
    };
  } catch {
    return null;
  }
}
