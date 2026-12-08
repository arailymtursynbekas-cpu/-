import React, { useMemo } from 'react';
import { playTickSound } from '../utils/sound';

interface SorobanAbacusProps {
  value: number;
  columns?: number;
  interactive?: boolean;
  onChange?: (nextValue: number) => void;
  showSignBadge?: boolean;
  compact?: boolean;
}

export const SorobanAbacus: React.FC<SorobanAbacusProps> = ({
  value,
  columns = 5,
  interactive = false,
  onChange,
  showSignBadge = false,
  compact = false,
}) => {
  const isNegative = value < 0;
  const absValue = Math.abs(Math.trunc(value));

  const digits = useMemo(() => {
    const arr: number[] = [];
    for (let i = columns - 1; i >= 0; i--) {
      const place = Math.pow(10, i);
      arr.push(Math.floor(absValue / place) % 10);
    }
    return arr;
  }, [absValue, columns]);

  const handleToggleUpper = (colIdx: number) => {
    if (!interactive || !onChange) return;
    const placeIdx = columns - 1 - colIdx;
    const placeVal = Math.pow(10, placeIdx);
    const curDigit = digits[colIdx];
    const hasUpper = curDigit >= 5;
    const nextDigit = hasUpper ? curDigit - 5 : curDigit + 5;
    const nextTotal = absValue + (nextDigit - curDigit) * placeVal;
    playTickSound(false);
    onChange(nextTotal);
  };

  const handleSelectLower = (colIdx: number, beadIndex: number) => {
    // beadIndex: 0 (top-most lower bead) .. 3 (bottom-most lower bead)
    if (!interactive || !onChange) return;
    const placeIdx = columns - 1 - colIdx;
    const placeVal = Math.pow(10, placeIdx);
    const curDigit = digits[colIdx];
    const hasUpper = curDigit >= 5;
    const curLower = curDigit % 5;

    // Clicking bead (beadIndex + 1): if already active up to that bead, lower it to beadIndex; otherwise raise up to beadIndex + 1
    const targetCount = beadIndex + 1;
    const nextLower = curLower >= targetCount ? beadIndex : targetCount;
    const nextDigit = (hasUpper ? 5 : 0) + nextLower;
    const nextTotal = absValue + (nextDigit - curDigit) * placeVal;
    playTickSound(false);
    onChange(nextTotal);
  };

  const colWidthClass = compact ? 'w-11 sm:w-12' : 'w-14 sm:w-16';
  const beadSizeClass = compact ? 'w-9 h-5 sm:w-10 sm:h-5' : 'w-11 h-6 sm:w-12 sm:h-7';

  return (
    <div className="inline-flex flex-col items-center select-none">
      {showSignBadge && (
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-wide text-stone-700">
          <span
            className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded font-mono text-base font-bold ${
              isNegative
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-stone-100 text-stone-800 border border-stone-300'
            }`}
          >
            {isNegative ? '− Вычитание' : '+ Прибавление'}
          </span>
        </div>
      )}

      {/* Outer Soroban Wooden Frame */}
      <div
        className={`relative rounded-xl border-4 border-stone-800 bg-[#FDFBF7] shadow-sm ${
          compact ? 'px-3 py-2.5' : 'px-4 py-3.5 sm:px-6 sm:py-4'
        }`}
      >
        <div className="flex items-stretch gap-1.5 sm:gap-2.5">
          {digits.map((digit, colIdx) => {
            const hasUpper = digit >= 5;
            const lowerCount = digit % 5;
            const placeFromRight = columns - 1 - colIdx;
            const isUnitRod = placeFromRight === 0;
            const isThousandRod = placeFromRight === 3;

            return (
              <div
                key={colIdx}
                className={`relative flex flex-col items-center ${colWidthClass}`}
              >
                {/* Vertical Rod */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-stone-300 rounded-full"
                />

                {/* Upper Deck (Heaven Bead = 5) */}
                <div className={`relative z-10 flex flex-col justify-between items-center w-full ${compact ? 'h-12' : 'h-14 sm:h-16'} py-1`}>
                  <button
                    type="button"
                    disabled={!interactive}
                    onClick={() => handleToggleUpper(colIdx)}
                    aria-label={`Разряд ${Math.pow(10, placeFromRight)}, верхняя косточка 5`}
                    style={{
                      transform: hasUpper
                        ? `translateY(${compact ? '18px' : '22px'})`
                        : 'translateY(0px)',
                    }}
                    className={`${beadSizeClass} rounded-full transition-transform duration-150 ease-out border shadow-xs flex items-center justify-center ${
                      hasUpper
                        ? 'bg-amber-500 border-amber-700'
                        : 'bg-stone-700 border-stone-900'
                    } ${interactive ? 'cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-amber-600' : 'cursor-default'}`}
                  >
                    <span className="w-3/5 h-0.5 rounded-full bg-white/30" />
                  </button>
                </div>

                {/* Reckoning Beam (Horizontal Bar) */}
                <div className="relative z-20 w-full h-2.5 bg-stone-800 rounded-xs flex items-center justify-center my-0.5">
                  {(isUnitRod || isThousandRod) && (
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-amber-300"
                    />
                  )}
                </div>

                {/* Lower Deck (4 Earth Beads = 1 each) */}
                <div className={`relative z-10 flex flex-col justify-between items-center w-full ${compact ? 'h-28 pt-1' : 'h-34 sm:h-36 pt-1.5'}`}>
                  {[0, 1, 2, 3].map((beadIdx) => {
                    const isActive = beadIdx < lowerCount;
                    return (
                      <button
                        key={beadIdx}
                        type="button"
                        disabled={!interactive}
                        onClick={() => handleSelectLower(colIdx, beadIdx)}
                        aria-label={`Разряд ${Math.pow(10, placeFromRight)}, нижняя косточка ${beadIdx + 1}`}
                        style={{
                          transform: isActive
                            ? 'translateY(0px)'
                            : `translateY(${compact ? '14px' : '18px'})`,
                        }}
                        className={`${beadSizeClass} rounded-full transition-transform duration-150 ease-out border shadow-xs flex items-center justify-center ${
                          isActive
                            ? 'bg-amber-500 border-amber-700'
                            : 'bg-stone-700 border-stone-900'
                        } ${interactive ? 'cursor-pointer hover:brightness-110 focus-visible:outline-2 focus-visible:outline-amber-600' : 'cursor-default'}`}
                      >
                        <span className="w-3/5 h-0.5 rounded-full bg-white/30" />
                      </button>
                    );
                  })}
                </div>

                {/* Subtle column digit label only in interactive mode */}
                {interactive && (
                  <div className="mt-2 font-mono text-xs font-semibold text-stone-500 tabular-nums">
                    {digit}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
