import { POINTS_PER_TROPHY, SessionRecord, Student } from '../types/trainer';
import { getModeMeta } from './mathEngine';

export interface SolvedExampleItem {
  expr: string;
  user: number;
  ans: number;
  ok: boolean;
}

export interface TrophyAwardPayload {
  studentName: string;
  studentGroup: string;
  trophyNumber: number;
  awardedAt: string;
  levelTitle: string;
  digits: number;
  speedSec: number;
  rows: number;
  examples: SolvedExampleItem[];
  correctCount: number;
  wrongCount: number;
  deductedPoints: number;
  finalPoints: number;
  totalTrophies: number;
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

export function encodeAwardPayload(payload: TrophyAwardPayload): string {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function decodeAwardPayload(token: string): TrophyAwardPayload | null {
  try {
    const bytes = fromBase64Url(token.trim());
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as TrophyAwardPayload;
    if (!parsed || !parsed.studentName || !Array.isArray(parsed.examples)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildAwardShareUrl(payload: TrophyAwardPayload): string {
  const token = encodeAwardPayload(payload);
  const base =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';
  return `${base}?award=${encodeURIComponent(token)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function buildAwardPayloadFromHistory(
  student: Student,
  allSessionsForStudent: SessionRecord[]
): TrophyAwardPayload {
  const ordered = allSessionsForStudent.slice(0, 25);
  const latest = ordered[0];
  const correctCount = allSessionsForStudent.filter((s) => s.isCorrect).length;
  const wrongCount = allSessionsForStudent.filter((s) => !s.isCorrect).length;
  const deductedPoints = wrongCount * 2;

  const levelTitle = latest
    ? `${getModeMeta(latest.mode).shortTitle} (${latest.digits} разр.)`
    : 'Тренажёр ментальной арифметики';

  return {
    studentName: student.name,
    studentGroup: student.group,
    trophyNumber: Math.max(1, student.trophies || Math.floor(student.points / POINTS_PER_TROPHY)),
    awardedAt: latest?.timestamp ?? new Date().toISOString(),
    levelTitle,
    digits: latest?.digits ?? 1,
    speedSec: latest?.speed ?? student.targetSpeedSec,
    rows: latest?.rows ?? 5,
    examples: ordered.map((s) => ({
      expr: s.expressionLabel,
      user: s.userAnswer,
      ans: s.correctAnswer,
      ok: s.isCorrect,
    })),
    correctCount,
    wrongCount,
    deductedPoints,
    finalPoints: student.points,
    totalTrophies: Math.max(1, student.trophies),
  };
}
