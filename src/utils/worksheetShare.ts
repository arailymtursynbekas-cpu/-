import { DigitCount, GeneratedProblem, TrainingMode } from '../types/trainer';
import { getModeMeta } from './mathEngine';

export interface WorksheetSolvedItem {
  /** Compact array of sequence numbers or [a, b] for operations */
  seq: number[];
  kind: 's' | 'o';
  op?: '×' | '÷';
  user: number | null;
  ans: number;
}

export interface WorksheetResultPayload {
  v: 1;
  code: string;
  studentName: string;
  dateLabel: string;
  completedAt: string;
  mode: TrainingMode;
  digits: DigitCount;
  rows: number;
  totalCount: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  finalScore: number;
  accuracyPct: number;
  items: WorksheetSolvedItem[];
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

export function buildWorksheetResultPayload(params: {
  taskCode: string;
  studentName: string;
  dateLabel: string;
  mode: TrainingMode;
  digits: DigitCount;
  rows: number;
  problems: GeneratedProblem[];
  answers: Record<number, string>;
}): WorksheetResultPayload {
  let correctCount = 0;
  let wrongCount = 0;
  let skippedCount = 0;

  const items: WorksheetSolvedItem[] = params.problems.map((prob, idx) => {
    const raw = (params.answers[idx] ?? '').trim();
    const parsed = raw === '' || raw === '-' ? null : Number(raw);
    const validUser = parsed !== null && !Number.isNaN(parsed) ? parsed : null;

    if (validUser === null) {
      skippedCount++;
    } else if (validUser === prob.correctAnswer) {
      correctCount++;
    } else {
      wrongCount++;
    }

    return {
      seq: prob.sequence,
      kind: prob.kind === 'sequence' ? 's' : 'o',
      op: prob.operator,
      user: validUser,
      ans: prob.correctAnswer,
    };
  });

  const totalCount = params.problems.length;
  const finalScore = correctCount - wrongCount * 2;
  const accuracyPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    v: 1,
    code: params.taskCode,
    studentName: params.studentName.trim() || 'Ученик',
    dateLabel: params.dateLabel,
    completedAt: new Date().toISOString(),
    mode: params.mode,
    digits: params.digits,
    rows: params.rows,
    totalCount,
    correctCount,
    wrongCount,
    skippedCount,
    finalScore,
    accuracyPct,
    items,
  };
}

export function encodeWorksheetResult(payload: WorksheetResultPayload): string {
  // Use ultra-compact tuple structure for items to keep URL short even for 50-100 examples
  const compact = {
    v: payload.v,
    c: payload.code,
    n: payload.studentName,
    d: payload.dateLabel,
    t: payload.completedAt,
    m: payload.mode,
    dg: payload.digits,
    r: payload.rows,
    tc: payload.totalCount,
    cc: payload.correctCount,
    wc: payload.wrongCount,
    sc: payload.skippedCount,
    fs: payload.finalScore,
    ap: payload.accuracyPct,
    it: payload.items.map((it) => [it.seq, it.kind, it.op ?? '', it.user, it.ans]),
  };
  const json = JSON.stringify(compact);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function decodeWorksheetResult(token: string): WorksheetResultPayload | null {
  try {
    const bytes = fromBase64Url(token.trim());
    const json = new TextDecoder().decode(bytes);
    const raw = JSON.parse(json) as {
      v: 1;
      c: string;
      n: string;
      d: string;
      t: string;
      m: TrainingMode;
      dg: DigitCount;
      r: number;
      tc: number;
      cc: number;
      wc: number;
      sc: number;
      fs: number;
      ap: number;
      it: Array<[number[], 's' | 'o', string, number | null, number]>;
    };
    if (!raw || !Array.isArray(raw.it) || !raw.m) return null;
    // Validate mode exists
    getModeMeta(raw.m);

    return {
      v: 1,
      code: raw.c,
      studentName: raw.n,
      dateLabel: raw.d,
      completedAt: raw.t,
      mode: raw.m,
      digits: raw.dg,
      rows: raw.r,
      totalCount: raw.tc,
      correctCount: raw.cc,
      wrongCount: raw.wc,
      skippedCount: raw.sc,
      finalScore: raw.fs,
      accuracyPct: raw.ap,
      items: raw.it.map(([seq, kind, op, user, ans]) => ({
        seq,
        kind,
        op: op === '×' || op === '÷' ? op : undefined,
        user,
        ans,
      })),
    };
  } catch {
    return null;
  }
}

export function buildWorksheetShareUrl(payload: WorksheetResultPayload): string {
  const token = encodeWorksheetResult(payload);
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${base}?sheet=${encodeURIComponent(token)}`;
}
