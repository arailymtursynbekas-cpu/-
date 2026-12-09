import React, { useRef, useState } from 'react';
import { playTickSound } from '../utils/sound';

export const SOROBAN_RODS = 13;
export const UNIT_ROD_INDEX = 6; // Exact center rod (0..5 left, 6 center, 7..12 right)

const ROD_PLACE_LABELS = [
  '1M',
  '100K',
  '10K',
  '1K',
  '100',
  '10',
  '1',
  '0.1',
  '0.01',
  '0.001',
  '10⁻⁴',
  '10⁻⁵',
  '10⁻⁶',
];

// Reference black dots on the white divider strip, centered on rod 6 (Units)
const DOT_RODS = new Set([0, 3, 6, 9, 12]);

export function createEmptyRods(): number[] {
  return Array.from({ length: SOROBAN_RODS }, () => 0);
}

export function rodsToDisplayString(rods: number[]): string {
  // Integer part: rods 0..6 (rightmost integer rod is central rod 6 = Units)
  let intStr = '';
  for (let i = 0; i <= UNIT_ROD_INDEX; i++) {
    intStr += String(rods[i] ?? 0);
  }
  const cleanInt = intStr.replace(/^0+(?=\d)/, '') || '0';

  // Decimal part: rods 7..12
  let decStr = '';
  for (let i = UNIT_ROD_INDEX + 1; i < SOROBAN_RODS; i++) {
    decStr += String(rods[i] ?? 0);
  }
  const cleanDec = decStr.replace(/0+$/, '');

  return cleanDec.length > 0 ? `${cleanInt}.${cleanDec}` : cleanInt;
}

export function rodsToNumber(rods: number[]): number {
  return Number(rodsToDisplayString(rods));
}

export function numberToRods(value: number): number[] {
  const rods = createEmptyRods();
  const abs = Math.abs(value);
  const str = abs.toString();
  const [intPart, decPart = ''] = str.split('.');

  for (let i = 0; i < intPart.length; i++) {
    const rodIdx = UNIT_ROD_INDEX - (intPart.length - 1 - i);
    if (rodIdx >= 0 && rodIdx <= UNIT_ROD_INDEX) {
      rods[rodIdx] = Number(intPart[i]) || 0;
    }
  }

  for (let i = 0; i < decPart.length; i++) {
    const rodIdx = UNIT_ROD_INDEX + 1 + i;
    if (rodIdx < SOROBAN_RODS) {
      rods[rodIdx] = Number(decPart[i]) || 0;
    }
  }

  return rods;
}

interface InteractiveSoroban13Props {
  rods: number[];
  onChange: (nextRods: number[]) => void;
  showPlaceLabels?: boolean;
}

interface DragState {
  pointerId: number;
  rodIdx: number;
  deck: 'upper' | 'lower';
  beadIdx: number;
  startY: number;
  deltaY: number;
  triggered: boolean;
}

const BEAD_TRAVEL_PX = 23;
const DRAG_THRESHOLD_PX = 8;

/** Glossy 3D biconical orange Soroban bead matching the real plastic abacus */
const PhotoExactBeadSvg: React.FC = () => (
  <svg
    viewBox="0 0 80 34"
    preserveAspectRatio="none"
    className="w-full h-full drop-shadow-[0_2px_2px_rgba(0,0,0,0.42)]"
    aria-hidden="true"
  >
    {/* Top cone half */}
    <polygon
      points="17,1.5 63,1.5 79,17 1,17"
      fill="url(#photoBeadTop)"
    />
    {/* Soft glossy light reflection on upper slope */}
    <polygon
      points="21,3.5 59,3.5 65,9.5 15,9.5"
      fill="url(#photoBeadShine)"
    />
    {/* Bottom cone half */}
    <polygon
      points="1,17 79,17 63,32.5 17,32.5"
      fill="url(#photoBeadBottom)"
    />
    {/* Crisp equator ridge highlight */}
    <line
      x1="2.5"
      y1="17"
      x2="77.5"
      y2="17"
      stroke="#FFD8A8"
      strokeOpacity="0.65"
      strokeWidth="1"
    />
    {/* Outer bevel contour */}
    <polygon
      points="17,1.5 63,1.5 79,17 63,32.5 17,32.5 1,17"
      fill="none"
      stroke="#7C2D12"
      strokeOpacity="0.85"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const InteractiveSoroban13: React.FC<InteractiveSoroban13Props> = ({
  rods,
  onChange,
  showPlaceLabels = true,
}) => {
  const [drag, setDrag] = useState<DragState | null>(null);
  const dragRef = useRef<DragState | null>(null);

  const updateDigit = (rodIdx: number, nextDigit: number) => {
    const clamped = Math.max(0, Math.min(9, nextDigit));
    if (rods[rodIdx] === clamped) return;
    const next = [...rods];
    next[rodIdx] = clamped;
    playTickSound(false);
    onChange(next);
  };

  const handlePointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    rodIdx: number,
    deck: 'upper' | 'lower',
    beadIdx: number
  ) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }
    const nextDrag: DragState = {
      pointerId: e.pointerId,
      rodIdx,
      deck,
      beadIdx,
      startY: e.clientY,
      deltaY: 0,
      triggered: false,
    };
    dragRef.current = nextDrag;
    setDrag(nextDrag);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const cur = dragRef.current;
    if (!cur || cur.pointerId !== e.pointerId) return;

    const dy = e.clientY - cur.startY;
    const updated: DragState = { ...cur, deltaY: dy };

    const digit = rods[cur.rodIdx] ?? 0;
    const hasUpper = digit >= 5;
    const lowerCount = digit % 5;

    if (!cur.triggered && Math.abs(dy) >= DRAG_THRESHOLD_PX) {
      if (cur.deck === 'upper') {
        if (dy > 0 && !hasUpper) {
          updateDigit(cur.rodIdx, digit + 5);
          updated.triggered = true;
        } else if (dy < 0 && hasUpper) {
          updateDigit(cur.rodIdx, digit - 5);
          updated.triggered = true;
        }
      } else {
        if (dy < 0) {
          const target = cur.beadIdx + 1;
          if (lowerCount < target) {
            updateDigit(cur.rodIdx, (hasUpper ? 5 : 0) + target);
            updated.triggered = true;
          }
        } else if (dy > 0) {
          const target = cur.beadIdx;
          if (lowerCount > target) {
            updateDigit(cur.rodIdx, (hasUpper ? 5 : 0) + target);
            updated.triggered = true;
          }
        }
      }
    }

    dragRef.current = updated;
    setDrag(updated);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const cur = dragRef.current;
    if (!cur || cur.pointerId !== e.pointerId) return;

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore
    }

    if (!cur.triggered && Math.abs(cur.deltaY) < DRAG_THRESHOLD_PX) {
      const digit = rods[cur.rodIdx] ?? 0;
      const hasUpper = digit >= 5;
      const lowerCount = digit % 5;

      if (cur.deck === 'upper') {
        updateDigit(cur.rodIdx, hasUpper ? digit - 5 : digit + 5);
      } else {
        const targetCount = cur.beadIdx + 1;
        const nextLower = lowerCount >= targetCount ? cur.beadIdx : targetCount;
        updateDigit(cur.rodIdx, (hasUpper ? 5 : 0) + nextLower);
      }
    }

    dragRef.current = null;
    setDrag(null);
  };

  const handlePointerCancel = () => {
    dragRef.current = null;
    setDrag(null);
  };

  return (
    <div className="inline-flex flex-col items-center select-none max-w-full">
      {/* Shared SVG gradients for glossy 3D orange Soroban beads */}
      <svg className="sr-only" aria-hidden="true">
        <defs>
          <linearGradient id="photoBeadTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFA94D" />
            <stop offset="55%" stopColor="#F97316" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <linearGradient id="photoBeadShine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.0" />
          </linearGradient>
          <linearGradient id="photoBeadBottom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EA580C" />
            <stop offset="60%" stopColor="#C2410C" />
            <stop offset="100%" stopColor="#9A3412" />
          </linearGradient>
        </defs>
      </svg>

      {/* Outer Glossy Black Molded Soroban Frame (matching photo) */}
      <div className="rounded-[12px] bg-gradient-to-b from-[#2A2A2E] via-[#121215] to-[#0A0A0C] p-[9px] sm:p-[11px] shadow-[0_18px_36px_-12px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.22)] border border-black">
        {/* Stepped Inner Black Recessed Well */}
        <div className="relative rounded-[6px] bg-[#0B0B0D] px-3 sm:px-5 py-[5px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.85)] overflow-hidden">
          {/* Two Symmetrical White Backplate Windows + Center Black Bridge (matching photo) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-[10px] inset-x-10 sm:inset-x-14 flex items-stretch gap-5 sm:gap-7"
          >
            <div className="flex-1 rounded-2xl bg-[#F5F4F2] shadow-[inset_0_2px_5px_rgba(0,0,0,0.22)]" />
            <div className="flex-1 rounded-2xl bg-[#F5F4F2] shadow-[inset_0_2px_5px_rgba(0,0,0,0.22)]" />
          </div>

          {/* 13 Vertical Rods & Orange Beads */}
          <div className="relative z-10 flex items-stretch gap-[2px]">
            {rods.map((digit, rodIdx) => {
              const hasUpper = digit >= 5;
              const lowerCount = digit % 5;
              const isUnitRod = rodIdx === UNIT_ROD_INDEX;
              const hasDot = DOT_RODS.has(rodIdx);

              // Live drag offset for upper bead
              let upperOffset = hasUpper ? BEAD_TRAVEL_PX : 0;
              if (
                drag &&
                drag.rodIdx === rodIdx &&
                drag.deck === 'upper' &&
                !drag.triggered
              ) {
                upperOffset = Math.max(
                  0,
                  Math.min(BEAD_TRAVEL_PX, upperOffset + drag.deltaY)
                );
              }

              return (
                <div
                  key={rodIdx}
                  className="relative flex flex-col items-center w-[46px] sm:w-[52px]"
                >
                  {/* Warm Light-Orange Cylindrical Rod (matching photo) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[5px] sm:w-[6px] rounded-full bg-gradient-to-r from-[#E58A3C] via-[#FDBB74] to-[#D97724] shadow-[1px_0_2px_rgba(0,0,0,0.35)]"
                  />

                  {/* Upper Deck (1 Heaven Bead = 5) */}
                  <div className="relative z-10 w-full h-[46px] flex flex-col items-center pt-[1px]">
                    <button
                      type="button"
                      onPointerDown={(e) => handlePointerDown(e, rodIdx, 'upper', 0)}
                      onPointerMove={handlePointerMove}
                      onPointerUp={handlePointerUp}
                      onPointerCancel={handlePointerCancel}
                      aria-label={`Разряд ${ROD_PLACE_LABELS[rodIdx]}, верхняя косточка 5`}
                      style={{
                        transform: `translateY(${upperOffset}px)`,
                        touchAction: 'none',
                      }}
                      className={`w-[46px] sm:w-[52px] h-[21px] sm:h-[22px] cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        drag?.rodIdx === rodIdx && drag?.deck === 'upper'
                          ? ''
                          : 'transition-transform duration-150 ease-out'
                      }`}
                    >
                      <PhotoExactBeadSvg />
                    </button>
                  </div>

                  {/* Horizontal Divider Beam: Black Bar with White Center Strip & Black Dots (matching photo) */}
                  <div className="relative z-20 -mx-[2px] w-[calc(100%+4px)] h-[12px] bg-[#161619] border-y border-black/90 flex items-center justify-center shadow-[0_2px_3px_rgba(0,0,0,0.45)]">
                    {/* Continuous white stripe across the beam */}
                    <div className="w-full h-[5px] bg-[#F1F1EF] flex items-center justify-center">
                      {hasDot && (
                        <span
                          aria-hidden="true"
                          title={
                            isUnitRod
                              ? 'Центральная точка (Единицы)'
                              : `Точка разряда (${ROD_PLACE_LABELS[rodIdx]})`
                          }
                          className={`rounded-full bg-[#111113] ${
                            isUnitRod
                              ? 'w-[5px] h-[5px] ring-2 ring-amber-400/90'
                              : 'w-[4px] h-[4px]'
                          }`}
                        />
                      )}
                    </div>
                  </div>

                  {/* Lower Deck (4 Snug Touching Earth Beads = 1 each) */}
                  <div className="relative z-10 w-full h-[114px] flex flex-col justify-start items-center pt-[1px]">
                    {[0, 1, 2, 3].map((beadIdx) => {
                      const isActive = beadIdx < lowerCount;
                      let lowerOffset = isActive ? 0 : BEAD_TRAVEL_PX;

                      if (
                        drag &&
                        drag.rodIdx === rodIdx &&
                        drag.deck === 'lower' &&
                        !drag.triggered
                      ) {
                        const pushingUp = drag.deltaY < 0 && beadIdx <= drag.beadIdx && !isActive;
                        const pushingDown = drag.deltaY > 0 && beadIdx >= drag.beadIdx && isActive;
                        if (pushingUp || pushingDown) {
                          lowerOffset = Math.max(
                            0,
                            Math.min(BEAD_TRAVEL_PX, lowerOffset + drag.deltaY)
                          );
                        }
                      }

                      return (
                        <button
                          key={beadIdx}
                          type="button"
                          onPointerDown={(e) => handlePointerDown(e, rodIdx, 'lower', beadIdx)}
                          onPointerMove={handlePointerMove}
                          onPointerUp={handlePointerUp}
                          onPointerCancel={handlePointerCancel}
                          aria-label={`Разряд ${ROD_PLACE_LABELS[rodIdx]}, нижняя косточка ${beadIdx + 1}`}
                          style={{
                            transform: `translateY(${lowerOffset}px)`,
                            touchAction: 'none',
                          }}
                          className={`w-[46px] sm:w-[52px] h-[21px] sm:h-[22px] cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-amber-400 ${
                            drag?.rodIdx === rodIdx && drag?.deck === 'lower'
                              ? ''
                              : 'transition-transform duration-150 ease-out'
                          }`}
                        >
                          <PhotoExactBeadSvg />
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Crisp Digit Readout & Place Labels Below Frame (Centered Units Highlighted) */}
      {showPlaceLabels && (
        <div className="mt-3 px-[21px] sm:px-[31px] flex flex-col gap-1">
          <div className="flex items-center gap-[2px]">
            {rods.map((digit, rodIdx) => {
              const isUnitRod = rodIdx === UNIT_ROD_INDEX;
              return (
                <div
                  key={rodIdx}
                  className={`w-[46px] sm:w-[52px] text-center font-mono text-xs sm:text-sm font-bold tabular-nums rounded py-0.5 ${
                    isUnitRod
                      ? 'bg-[#F7B940] text-stone-950 ring-1 ring-amber-500'
                      : digit > 0
                        ? 'bg-orange-50 text-orange-700'
                        : 'text-stone-400'
                  }`}
                >
                  {digit}
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-[2px]">
            {ROD_PLACE_LABELS.map((label, rodIdx) => {
              const isUnitRod = rodIdx === UNIT_ROD_INDEX;
              return (
                <div
                  key={rodIdx}
                  className={`w-[46px] sm:w-[52px] text-center font-mono text-[10px] sm:text-[11px] tabular-nums ${
                    isUnitRod
                      ? 'font-bold text-amber-800'
                      : rodIdx < UNIT_ROD_INDEX
                        ? 'font-medium text-stone-600'
                        : 'text-stone-400'
                  }`}
                >
                  {isUnitRod ? 'Ед (1)' : label}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
