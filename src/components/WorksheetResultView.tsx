import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Instagram,
  MessageCircle,
  MinusCircle,
  Phone,
  XCircle,
} from 'lucide-react';
import { getModeMeta } from '../utils/mathEngine';
import { copyTextToClipboard } from '../utils/awardShare';
import { WorksheetResultPayload, buildWorksheetShareUrl } from '../utils/worksheetShare';
import { BrandLogo } from './BrandLogo';

interface WorksheetResultViewProps {
  result: WorksheetResultPayload;
  onBackToTrainer: () => void;
}

export const WorksheetResultView: React.FC<WorksheetResultViewProps> = ({
  result,
  onBackToTrainer,
}) => {
  const [copied, setCopied] = useState(false);
  const modeMeta = getModeMeta(result.mode);

  const shareUrl = useMemo(() => buildWorksheetShareUrl(result), [result]);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const completedLabel = useMemo(() => {
    try {
      return new Date(result.completedAt).toLocaleString('ru-RU', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return result.dateLabel;
    }
  }, [result.completedAt, result.dateLabel]);

  const blocks = useMemo(() => {
    const out: { startIndex: number; items: typeof result.items }[] = [];
    for (let i = 0; i < result.items.length; i += 10) {
      out.push({ startIndex: i, items: result.items.slice(i, i + 10) });
    }
    return out;
  }, [result.items]);

  const numRowsInGrid = modeMeta.supportsSequence ? result.rows : 2;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      {/* Top Action Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToTrainer}
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Перейти к тренажёру</span>
        </button>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2 text-xs sm:text-sm font-bold text-stone-900 cursor-pointer min-h-[40px]"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Ссылка скопирована!' : 'Скопировать ссылку на результат'}</span>
        </button>
      </div>

      {/* Main Result Header Card */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
          <div className="flex items-center gap-3.5">
            <BrandLogo size="md" />
            <div>
              <div className="font-display text-base font-bold text-stone-900">
                БҮРКІТ оқу орталығы · Результат письменной работы
              </div>
              <div className="mt-0.5 text-xs text-stone-500">
                Дата выполнения: {completedLabel} · Код: <span className="font-mono font-semibold text-stone-700">{result.code}</span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-stone-600">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Phone className="w-3 h-3 text-amber-600" />
                  87476950523
                </span>
                <span className="inline-flex items-center gap-1 font-mono">
                  <MessageCircle className="w-3 h-3 text-emerald-600" />
                  WhatsApp: 87476950523
                </span>
                <span className="inline-flex items-center gap-1">
                  <Instagram className="w-3 h-3 text-amber-600" />
                  @burkit_oku_ortalygy
                </span>
              </div>
            </div>
          </div>

          <div className="sm:text-right">
            <div className="text-xs text-stone-500">Ученик</div>
            <div className="font-display text-xl font-bold text-stone-900">
              {result.studentName}
            </div>
          </div>
        </div>

        {/* Parameters Row */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-stone-100 pb-5 text-sm">
          <div>
            <div className="text-xs text-stone-500">Уровень сложности</div>
            <div className="mt-0.5 font-semibold text-stone-900">{modeMeta.shortTitle}</div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Разрядность чисел</div>
            <div className="mt-0.5 font-mono font-semibold text-stone-900 tabular-nums">
              {result.digits} разр.
            </div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Количество рядов</div>
            <div className="mt-0.5 font-mono font-semibold text-stone-900 tabular-nums">
              {modeMeta.supportsSequence ? `${result.rows} ряд.` : '2 операнда'}
            </div>
          </div>
          <div>
            <div className="text-xs text-stone-500">Количество примеров</div>
            <div className="mt-0.5 font-mono font-semibold text-stone-900 tabular-nums">
              {result.totalCount}
            </div>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
            <div className="text-xs text-emerald-800 font-medium">Правильно</div>
            <div className="mt-1 font-display text-2xl font-bold text-emerald-800 tabular-nums">
              {result.correctCount}
            </div>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5">
            <div className="text-xs text-red-800 font-medium">Ошибок</div>
            <div className="mt-1 font-display text-2xl font-bold text-red-800 tabular-nums">
              {result.wrongCount}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="text-xs text-stone-600 font-medium">Пропущено</div>
            <div className="mt-1 font-display text-2xl font-bold text-stone-700 tabular-nums">
              {result.skippedCount}
            </div>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-3.5">
            <div className="text-xs text-stone-600 font-medium">Точность</div>
            <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
              {result.accuracyPct}%
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
            <div className="text-xs text-amber-900 font-medium">Итоговый балл</div>
            <div className="mt-1 font-display text-2xl font-bold text-stone-900 tabular-nums">
              {result.finalScore > 0 ? `+${result.finalScore}` : result.finalScore}
            </div>
          </div>
        </div>
      </div>

      {/* Solved Examples Grid (exact 10-column visual format with color-coded student & correct answers) */}
      <div className="mt-7 rounded-2xl border border-stone-200 bg-white p-5 sm:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
            Все примеры и ответы ({result.items.length})
          </h2>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" /> Верный ответ
            </span>
            <span className="inline-flex items-center gap-1 text-red-700 font-medium">
              <XCircle className="w-3.5 h-3.5" /> Ошибка (внизу верный)
            </span>
            <span className="inline-flex items-center gap-1 text-stone-500 font-medium">
              <MinusCircle className="w-3.5 h-3.5" /> Пропущен
            </span>
          </div>
        </div>

        <div className="space-y-5">
          {blocks.map((block) => (
            <div key={block.startIndex} className="overflow-x-auto">
              <table className="w-full border-collapse table-fixed min-w-[640px]">
                <tbody>
                  {/* Index Row */}
                  <tr className="bg-stone-50">
                    {block.items.map((_, idx) => (
                      <td
                        key={idx}
                        className="border border-stone-300 px-1.5 py-0.5 text-left font-mono text-[11px] font-semibold text-stone-500 tabular-nums"
                      >
                        {block.startIndex + idx + 1}.
                      </td>
                    ))}
                  </tr>

                  {/* Stacked Numbers */}
                  {Array.from({ length: numRowsInGrid }).map((_, rIdx) => (
                    <tr key={rIdx}>
                      {block.items.map((item, cIdx) => {
                        let cellText = '';
                        if (item.kind === 's') {
                          const val = item.seq[rIdx];
                          cellText =
                            rIdx === 0
                              ? `${val}`
                              : val >= 0
                                ? `${val}`
                                : `-${Math.abs(val)}`;
                        } else {
                          const a = item.seq[0];
                          const b = item.seq[1];
                          const op = item.op ?? '×';
                          cellText = rIdx === 0 ? `${a}` : `${op} ${b}`;
                        }
                        return (
                          <td
                            key={cIdx}
                            className={`border border-stone-300 px-1 py-1 text-center font-display font-bold text-black tabular-nums leading-tight ${
                              result.digits >= 4
                                ? 'text-sm'
                                : result.digits === 3
                                  ? 'text-base'
                                  : 'text-lg'
                            }`}
                          >
                            {cellText}
                          </td>
                        );
                      })}
                    </tr>
                  ))}

                  {/* Student Answer Row */}
                  <tr>
                    {block.items.map((item, cIdx) => {
                      const isOk = item.user !== null && item.user === item.ans;
                      const isWrong = item.user !== null && item.user !== item.ans;
                      return (
                        <td
                          key={cIdx}
                          className={`border px-1 py-1.5 text-center font-mono text-sm font-bold tabular-nums ${
                            isOk
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-800'
                              : isWrong
                                ? 'border-red-400 bg-red-50 text-red-800'
                                : 'border-stone-300 bg-stone-50 text-stone-400'
                          }`}
                        >
                          {item.user !== null ? item.user : '—'}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Correct Answer Reference Row */}
                  <tr className="bg-stone-50/60">
                    {block.items.map((item, cIdx) => {
                      const isOk = item.user !== null && item.user === item.ans;
                      return (
                        <td
                          key={cIdx}
                          className="border border-stone-300 px-1 py-1 text-center font-mono text-[11px] text-stone-600 tabular-nums"
                        >
                          {isOk ? '✓' : `отв: ${item.ans}`}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
