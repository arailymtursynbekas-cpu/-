import { DigitCount, GeneratedProblem, TrainingMode } from '../types/trainer';

export interface ModeMeta {
  id: TrainingMode;
  title: string;
  shortTitle: string;
  description: string;
  formulaHint: string;
  supportsSequence: boolean;
  category: 'base' | 'mirror' | 'tens';
  minDigits?: DigitCount;
  examplePreview?: string;
}

export const TRAINING_MODES: ModeMeta[] = [
  {
    id: 'simple',
    title: 'ПРОСТЫЕ ПРИМЕРЫ',
    shortTitle: 'Простые примеры',
    description: 'Прямой счёт на косточках абакуса без переходов через 5 и 10.',
    formulaHint: 'Прямое сложение и вычитание в пределах спицы',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'formula5',
    title: 'ФОРМУЛА 5',
    shortTitle: 'Формула 5',
    description: 'Отработка «маленьких друзей» с опорой на верхнюю косточку 5.',
    formulaHint: '+1 = +5 − 4, +2 = +5 − 3, +3 = +5 − 2, +4 = +5 − 1 (и обратно)',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'formula10plus',
    title: 'ФОРМУЛА 10 +',
    shortTitle: 'Формула 10 +',
    description: 'Сложение с переходом через разряд («большие друзья» на +10).',
    formulaHint: '+9 = +10 − 1, +8 = +10 − 2 ... +1 = +10 − 9',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'formula10minus',
    title: 'ФОРМУЛА 10 -',
    shortTitle: 'Формула 10 −',
    description: 'Вычитание с заимствованием из старшего разряда («большие друзья» на −10).',
    formulaHint: '−9 = −10 + 1, −8 = −10 + 2 ... −1 = −10 + 9',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'all_formulas',
    title: 'НА ВСЕ ФОРМУЛЫ',
    shortTitle: 'На все формулы',
    description: 'Комбинированные примеры на все правила соробана, включая «семью».',
    formulaHint: 'Смешанные переходы через 5, 10 и комбинированные формулы',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'multiplication',
    title: 'УМНОЖЕНИЕ',
    shortTitle: 'Умножение',
    description: 'Устное и абакусное перемножение многозначных чисел на скорость.',
    formulaHint: 'Поразрядное умножение со смещением спиц',
    supportsSequence: false,
    category: 'base',
  },
  {
    id: 'division',
    title: 'ДЕЛЕНИЕ',
    shortTitle: 'Деление',
    description: 'Точное целочисленное деление без остатка для отработки техники.',
    formulaHint: 'Обратное разложение делимого на абакусе',
    supportsSequence: false,
    category: 'base',
  },
  {
    id: 'crazy',
    title: '«CRAZY РЕЖИМ»',
    shortTitle: 'Crazy режим',
    description: 'Повышенная концентрация: резкая смена знаков и темповые скачки.',
    formulaHint: 'Смешанная разрядность и непредсказуемая динамика',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'flash_anzan',
    title: 'ФЛЕШ-АНЗАН',
    shortTitle: 'Флеш-анзан',
    description: 'Олимпиадный режим визуализации воображаемого абакуса на высокой скорости.',
    formulaHint: 'Ментальная визуализация образа косточек без физического счёта',
    supportsSequence: true,
    category: 'base',
  },
  {
    id: 'mirror_simple',
    title: 'ЗЕРКАЛЬНЫЕ · БЕЗ ФОРМУЛЫ',
    shortTitle: 'Зеркальные (без формулы)',
    description: 'Симметричные числа (11, 22, 33...) для синхронного счёта двумя руками без формул.',
    formulaHint: 'Прямой счёт: 11 + 22 + 11 − 33 + 55',
    supportsSequence: true,
    category: 'mirror',
    minDigits: 2,
    examplePreview: '11 + 22 + 11 − 33 + 55',
  },
  {
    id: 'mirror_formula5',
    title: 'ЗЕРКАЛЬНЫЕ · ФОРМУЛА 5',
    shortTitle: 'Зеркальные (Формула 5)',
    description: 'Зеркальные числа с отработкой «маленьких друзей» на двух спицах одновременно.',
    formulaHint: 'Формула 5 на зеркальных числах: 22 + 33 − 11 + 44',
    supportsSequence: true,
    category: 'mirror',
    minDigits: 2,
    examplePreview: '22 + 33 − 11 + 44 − 55',
  },
  {
    id: 'mirror_all',
    title: 'ЗЕРКАЛЬНЫЕ · ВСЕ ФОРМУЛЫ',
    shortTitle: 'Зеркальные (все формулы)',
    description: 'Зеркальные числа с переходами через 5 и 10 для уверенного владения двумя руками.',
    formulaHint: 'Все формулы соробана на числах 11–99 (111–999)',
    supportsSequence: true,
    category: 'mirror',
    minDigits: 2,
    examplePreview: '44 + 77 − 33 + 66 − 88',
  },
  {
    id: 'tens_simple',
    title: 'ДЕСЯТКИ · БЕЗ ФОРМУЛЫ',
    shortTitle: 'Десятки (без формулы)',
    description: 'Круглые десятки (10, 20, 50...) для прямого счёта на второй спице без формул.',
    formulaHint: 'Прямой счёт десятками: 10 + 50 + 30 − 60',
    supportsSequence: true,
    category: 'tens',
    minDigits: 2,
    examplePreview: '10 + 50 + 30 − 60',
  },
  {
    id: 'tens_formula5',
    title: 'ДЕСЯТКИ · ФОРМУЛА 5',
    shortTitle: 'Десятки (Формула 5)',
    description: 'Отработка формулы 5 на круглых десятках (+40 = +50 − 10, −30 = −50 + 20).',
    formulaHint: 'Формула 5 на десятках: 30 + 40 − 20 + 30',
    supportsSequence: true,
    category: 'tens',
    minDigits: 2,
    examplePreview: '30 + 40 − 20 + 40 − 50',
  },
  {
    id: 'tens_all',
    title: 'ДЕСЯТКИ · ВСЕ ФОРМУЛЫ',
    shortTitle: 'Десятки (все формулы)',
    description: 'Круглые десятки с переходом через сотню (+100 / −100) и смешанными формулами.',
    formulaHint: 'Все формулы на десятках: 60 + 70 − 40 + 80',
    supportsSequence: true,
    category: 'tens',
    minDigits: 2,
    examplePreview: '60 + 70 − 40 + 50 − 80',
  },
];

export const SPEED_OPTIONS: number[] = [
  0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.3, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5,
];

export const ROW_OPTIONS: number[] = Array.from({ length: 18 }, (_, i) => i + 3);

export const DIGIT_OPTIONS: DigitCount[] = [1, 2, 3, 4];

export function getModeMeta(mode: TrainingMode): ModeMeta {
  return TRAINING_MODES.find((m) => m.id === mode) ?? TRAINING_MODES[0];
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function getDigitAt(value: number, place: number): number {
  return Math.floor(Math.abs(value) / Math.pow(10, place)) % 10;
}

function canDirectAddDigit(cur: number, delta: number): boolean {
  const curUpper = cur >= 5 ? 1 : 0;
  const curLower = cur % 5;
  const dUpper = delta >= 5 ? 1 : 0;
  const dLower = delta % 5;
  return curUpper + dUpper <= 1 && curLower + dLower <= 4;
}

function canDirectSubDigit(cur: number, delta: number): boolean {
  const curUpper = cur >= 5 ? 1 : 0;
  const curLower = cur % 5;
  const dUpper = delta >= 5 ? 1 : 0;
  const dLower = delta % 5;
  return curUpper >= dUpper && curLower >= dLower;
}

function canFormula5AddDigit(cur: number, delta: number): boolean {
  if (delta < 1 || delta > 4) return false;
  return cur < 5 && cur + delta >= 5 && cur + delta <= 9;
}

function canFormula5SubDigit(cur: number, delta: number): boolean {
  if (delta < 1 || delta > 4) return false;
  return cur >= 5 && cur - delta < 5 && cur - delta >= 0;
}

function buildFirstNumber(digits: DigitCount, mode: TrainingMode): number {
  const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const maxVal = Math.pow(10, digits) - 1;
  if (mode === 'formula10minus') {
    // Ensure a reasonable starting base so borrowing from 10 is possible early
    return randInt(Math.max(minVal, Math.pow(10, digits - 1) * 3), maxVal);
  }
  return randInt(minVal, maxVal);
}

function buildDirectStep(runningTotal: number, digits: DigitCount): number {
  const placePowers = Array.from({ length: digits }, (_, i) => Math.pow(10, i));
  const addOptionsPerPlace: number[][] = [];
  const subOptionsPerPlace: number[][] = [];

  for (let p = 0; p < digits; p++) {
    const cur = getDigitAt(runningTotal, p);
    const addDigits: number[] = [];
    const subDigits: number[] = [];
    for (let d = 0; d <= 9; d++) {
      if (canDirectAddDigit(cur, d)) addDigits.push(d);
      if (canDirectSubDigit(cur, d)) subDigits.push(d);
    }
    addOptionsPerPlace.push(addDigits);
    subOptionsPerPlace.push(subDigits);
  }

  const canAddNonZero = addOptionsPerPlace.some((opts) => opts.some((d) => d > 0));
  const canSubNonZero = runningTotal > 0 && subOptionsPerPlace.some((opts) => opts.some((d) => d > 0));

  let preferSign: 1 | -1 = Math.random() < 0.55 ? 1 : -1;
  if (preferSign === 1 && !canAddNonZero) preferSign = -1;
  if (preferSign === -1 && !canSubNonZero) preferSign = 1;

  const chosenPool = preferSign === 1 ? addOptionsPerPlace : subOptionsPerPlace;
  let value = 0;

  for (let p = 0; p < digits; p++) {
    const opts = chosenPool[p];
    const nonZeroOpts = opts.filter((d) => d > 0);
    // Encourage leading digit to be non-zero when possible
    const d =
      p === digits - 1 && nonZeroOpts.length > 0
        ? pickRandom(nonZeroOpts)
        : opts.length > 0
          ? pickRandom(opts)
          : 0;
    value += d * placePowers[p];
  }

  if (value === 0) {
    for (let p = 0; p < digits; p++) {
      const nonZeroOpts = chosenPool[p].filter((d) => d > 0);
      if (nonZeroOpts.length > 0) {
        value += pickRandom(nonZeroOpts) * placePowers[p];
        break;
      }
    }
  }

  return preferSign * value;
}

function buildFormula5Step(runningTotal: number, digits: DigitCount): number {
  const placePowers = Array.from({ length: digits }, (_, i) => Math.pow(10, i));
  const candidates: number[] = [];

  for (const sign of [1, -1] as const) {
    let f5Count = 0;
    let val = 0;
    let valid = true;

    for (let p = 0; p < digits; p++) {
      const cur = getDigitAt(runningTotal, p);
      const f5Opts: number[] = [];
      const directOpts: number[] = [];

      for (let d = 0; d <= 9; d++) {
        if (sign === 1) {
          if (canFormula5AddDigit(cur, d)) f5Opts.push(d);
          if (canDirectAddDigit(cur, d)) directOpts.push(d);
        } else {
          if (canFormula5SubDigit(cur, d)) f5Opts.push(d);
          if (canDirectSubDigit(cur, d)) directOpts.push(d);
        }
      }

      if (f5Opts.length > 0 && (f5Count === 0 || Math.random() < 0.65)) {
        val += pickRandom(f5Opts) * placePowers[p];
        f5Count++;
      } else if (directOpts.length > 0) {
        const nonZero = directOpts.filter((d) => d > 0);
        const pickFrom = p === digits - 1 && nonZero.length > 0 ? nonZero : directOpts;
        val += pickRandom(pickFrom) * placePowers[p];
      } else {
        valid = false;
      }
    }

    if (valid && val > 0 && runningTotal + sign * val >= 0) {
      if (f5Count > 0) {
        candidates.push(sign * val);
      }
    }
  }

  if (candidates.length > 0) {
    return pickRandom(candidates);
  }
  return buildDirectStep(runningTotal, digits);
}

function buildFormula10PlusStep(runningTotal: number, digits: DigitCount): number {
  const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const maxVal = Math.pow(10, digits) - 1;

  // Prefer an addition that triggers a carry (+10) in units or tens place
  const addAttempts: number[] = [];
  for (let i = 0; i < 24; i++) {
    const candidate = randInt(minVal, maxVal);
    const curUnit = runningTotal % 10;
    const candUnit = candidate % 10;
    if (curUnit + candUnit >= 10) {
      addAttempts.push(candidate);
    }
  }

  // Also allow safe subtraction without borrowing from 10 if runningTotal gets large
  const canSubDirect = runningTotal > minVal && Math.random() < 0.35;
  if (canSubDirect) {
    const directSub = buildDirectStep(runningTotal, digits);
    if (directSub < 0) return directSub;
  }

  if (addAttempts.length > 0 && runningTotal < maxVal * 3.5) {
    return pickRandom(addAttempts);
  }

  if (runningTotal >= minVal * 2) {
    const direct = buildDirectStep(runningTotal, digits);
    if (direct !== 0) return direct;
  }

  return randInt(minVal, maxVal);
}

function buildFormula10MinusStep(runningTotal: number, digits: DigitCount): number {
  const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const maxVal = Math.pow(10, digits) - 1;

  // Try subtraction that borrows across 10 while keeping runningTotal >= 0
  if (runningTotal >= minVal + 2) {
    const borrowCandidates: number[] = [];
    const upperBound = Math.min(maxVal, runningTotal);
    for (let i = 0; i < 28; i++) {
      const cand = randInt(Math.min(minVal, upperBound), upperBound);
      if (cand > 0 && runningTotal - cand >= 0) {
        const curUnit = runningTotal % 10;
        const candUnit = cand % 10;
        if (curUnit < candUnit) {
          borrowCandidates.push(-cand);
        }
      }
    }
    if (borrowCandidates.length > 0) {
      return pickRandom(borrowCandidates);
    }
  }

  // Replenish running total with an addition
  const addVal = randInt(minVal, maxVal);
  return addVal;
}

function buildGeneralStep(
  runningTotal: number,
  digits: DigitCount,
  allowNegativeTotal: boolean,
  lastStep: number
): number {
  const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
  const maxVal = Math.pow(10, digits) - 1;

  for (let attempt = 0; attempt < 25; attempt++) {
    const magnitude =
      allowNegativeTotal && Math.random() < 0.3 && digits > 1
        ? randInt(1, maxVal)
        : randInt(minVal, maxVal);
    const sign =
      allowNegativeTotal || runningTotal >= magnitude
        ? Math.random() < 0.55
          ? 1
          : -1
        : 1;
    const step = sign * magnitude;
    if (step !== -lastStep && step !== lastStep && (allowNegativeTotal || runningTotal + step >= 0)) {
      return step;
    }
  }

  return randInt(minVal, maxVal);
}

function buildScaledSingleDigitSequence(
  rows: number,
  unitMultiplier: number,
  rule: 'simple' | 'formula5' | 'all_formulas'
): number[] {
  const sequence: number[] = [];
  let runningDigit = randInt(1, 9);
  let runningTotal = runningDigit * unitMultiplier;
  sequence.push(runningTotal);

  for (let i = 1; i < rows; i++) {
    const prev = sequence[sequence.length - 1];

    if (rule === 'simple') {
      const addOpts: number[] = [];
      const subOpts: number[] = [];
      for (let d = 1; d <= 9; d++) {
        if (canDirectAddDigit(runningDigit, d)) addOpts.push(d);
        if (canDirectSubDigit(runningDigit, d)) subOpts.push(d);
      }

      const candidates: number[] = [
        ...addOpts.map((d) => d * unitMultiplier),
        ...subOpts.map((d) => -d * unitMultiplier),
      ].filter((step) => step !== -prev);

      const chosen =
        candidates.length > 0
          ? pickRandom(candidates)
          : addOpts.length > 0
            ? pickRandom(addOpts) * unitMultiplier
            : -pickRandom(subOpts) * unitMultiplier;

      sequence.push(chosen);
      runningTotal += chosen;
      runningDigit = Math.round(runningTotal / unitMultiplier);
    } else if (rule === 'formula5') {
      const f5Candidates: number[] = [];
      const directCandidates: number[] = [];

      for (let d = 1; d <= 9; d++) {
        if (canFormula5AddDigit(runningDigit, d)) f5Candidates.push(d * unitMultiplier);
        else if (canDirectAddDigit(runningDigit, d)) directCandidates.push(d * unitMultiplier);

        if (canFormula5SubDigit(runningDigit, d)) f5Candidates.push(-d * unitMultiplier);
        else if (canDirectSubDigit(runningDigit, d)) directCandidates.push(-d * unitMultiplier);
      }

      const filteredF5 = f5Candidates.filter((step) => step !== -prev);
      const filteredDirect = directCandidates.filter((step) => step !== -prev);

      let chosen: number;
      if (filteredF5.length > 0 && (Math.random() < 0.72 || filteredDirect.length === 0)) {
        chosen = pickRandom(filteredF5);
      } else if (filteredDirect.length > 0) {
        chosen = pickRandom(filteredDirect);
      } else if (f5Candidates.length > 0) {
        chosen = pickRandom(f5Candidates);
      } else {
        chosen = pickRandom(directCandidates);
      }

      sequence.push(chosen);
      runningTotal += chosen;
      runningDigit = Math.round(runningTotal / unitMultiplier);
    } else {
      // all_formulas: any 1..9 * unitMultiplier while keeping runningTotal >= 0
      const candidates: number[] = [];
      for (let d = 1; d <= 9; d++) {
        const addStep = d * unitMultiplier;
        const subStep = -d * unitMultiplier;
        if (addStep !== -prev && addStep !== prev) candidates.push(addStep);
        if (runningTotal + subStep >= 0 && subStep !== -prev && subStep !== prev) {
          candidates.push(subStep);
        }
      }
      const chosen = candidates.length > 0 ? pickRandom(candidates) : randInt(1, 9) * unitMultiplier;
      sequence.push(chosen);
      runningTotal += chosen;
    }
  }

  return sequence;
}

export function generateProblem(mode: TrainingMode, digits: DigitCount, rows: number): GeneratedProblem {
  if (
    mode === 'mirror_simple' ||
    mode === 'mirror_formula5' ||
    mode === 'mirror_all' ||
    mode === 'tens_simple' ||
    mode === 'tens_formula5' ||
    mode === 'tens_all'
  ) {
    const effectiveDigits = Math.max(2, digits) as DigitCount;
    const isMirror = mode.startsWith('mirror_');
    const unitMultiplier = isMirror
      ? Number('1'.repeat(effectiveDigits))
      : Math.pow(10, effectiveDigits - 1);
    const rule = mode.endsWith('_simple')
      ? 'simple'
      : mode.endsWith('_formula5')
        ? 'formula5'
        : 'all_formulas';

    const sequence = buildScaledSingleDigitSequence(rows, unitMultiplier, rule);
    const total = sequence.reduce((acc, v) => acc + v, 0);
    const expressionLabel = sequence
      .map((n, idx) => (idx === 0 ? `${n}` : n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`))
      .join(' ');

    return {
      mode,
      kind: 'sequence',
      sequence,
      expressionLabel,
      correctAnswer: total,
    };
  }

  if (mode === 'multiplication') {
    let a = 2;
    let b = 2;
    if (digits === 1) {
      a = randInt(2, 9);
      b = randInt(2, 9);
    } else if (digits === 2) {
      a = randInt(12, 98);
      b = randInt(2, 9);
    } else if (digits === 3) {
      a = randInt(104, 998);
      b = Math.random() < 0.65 ? randInt(3, 9) : randInt(12, 29);
    } else {
      a = randInt(1012, 9989);
      b = Math.random() < 0.6 ? randInt(3, 9) : randInt(12, 49);
    }
    const answer = a * b;
    return {
      mode,
      kind: 'operation',
      sequence: [a, b],
      operator: '×',
      operands: [a, b],
      expressionLabel: `${a} × ${b}`,
      correctAnswer: answer,
    };
  }

  if (mode === 'division') {
    let divisor = 2;
    let quotient = 4;
    if (digits === 1) {
      divisor = randInt(2, 9);
      quotient = randInt(2, 9);
    } else if (digits === 2) {
      divisor = randInt(2, 9);
      quotient = randInt(11, Math.floor(99 / divisor));
    } else if (digits === 3) {
      divisor = randInt(3, 12);
      quotient = randInt(Math.ceil(100 / divisor), Math.floor(999 / divisor));
    } else {
      divisor = randInt(4, 19);
      quotient = randInt(Math.ceil(1000 / divisor), Math.floor(9999 / divisor));
    }
    const dividend = divisor * quotient;
    return {
      mode,
      kind: 'operation',
      sequence: [dividend, divisor],
      operator: '÷',
      operands: [dividend, divisor],
      expressionLabel: `${dividend} ÷ ${divisor}`,
      correctAnswer: quotient,
    };
  }

  const sequence: number[] = [];
  const first = buildFirstNumber(digits, mode);
  sequence.push(first);
  let runningTotal = first;

  for (let i = 1; i < rows; i++) {
    const prev = sequence[sequence.length - 1];
    let nextStep = 0;

    if (mode === 'simple') {
      nextStep = buildDirectStep(runningTotal, digits);
    } else if (mode === 'formula5') {
      nextStep = buildFormula5Step(runningTotal, digits);
    } else if (mode === 'formula10plus') {
      nextStep = buildFormula10PlusStep(runningTotal, digits);
    } else if (mode === 'formula10minus') {
      nextStep = buildFormula10MinusStep(runningTotal, digits);
    } else if (mode === 'crazy') {
      const randomDigits = (Math.random() < 0.35 && digits > 1 ? digits - 1 : digits) as DigitCount;
      nextStep = buildGeneralStep(runningTotal, randomDigits, true, prev);
    } else {
      nextStep = buildGeneralStep(runningTotal, digits, false, prev);
    }

    if (nextStep === 0) {
      nextStep = randInt(1, Math.pow(10, digits) - 1);
    }

    sequence.push(nextStep);
    runningTotal += nextStep;
  }

  const expressionLabel = sequence
    .map((n, idx) => (idx === 0 ? `${n}` : n >= 0 ? `+ ${n}` : `− ${Math.abs(n)}`))
    .join(' ');

  return {
    mode,
    kind: 'sequence',
    sequence,
    expressionLabel,
    correctAnswer: runningTotal,
  };
}

export function formatNumberSpaced(n: number): string {
  return n.toString();
}
