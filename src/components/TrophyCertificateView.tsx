import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Instagram,
  MessageCircle,
  Music,
  Phone,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  TrophyAwardPayload,
  buildAwardShareUrl,
  copyTextToClipboard,
} from '../utils/awardShare';
import { playTrophyFanfare } from '../utils/sound';
import { BrandLogo } from './BrandLogo';

export const TROPHY_PHOTO_PATH = '/src/assets/images/trophy_award_photo_1796756234881.jpg';

interface TrophyCertificateViewProps {
  award: TrophyAwardPayload;
  onBackToTrainer: () => void;
}

export const TrophyCertificateView: React.FC<TrophyCertificateViewProps> = ({
  award,
  onBackToTrainer,
}) => {
  const [photoError, setPhotoError] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = buildAwardShareUrl(award);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  const formattedDate = new Date(award.awardedAt).toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const totalSolved = award.correctCount + award.wrongCount;
  const accuracyPct = totalSolved > 0 ? Math.round((award.correctCount / totalSolved) * 100) : 100;

  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-12">
      {/* Top Action Strip */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToTrainer}
          className="inline-flex items-center gap-2 text-sm font-medium text-amber-800 hover:text-amber-950 underline underline-offset-4 cursor-pointer min-h-[40px]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Вернуться к тренажёру</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => playTrophyFanfare()}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white hover:bg-stone-50 px-4 py-2 text-xs sm:text-sm font-medium text-stone-800 cursor-pointer min-h-[40px]"
          >
            <Music className="w-4 h-4 text-amber-600" />
            <span>Торжественная музыка</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-4 py-2 text-xs sm:text-sm font-bold text-stone-900 cursor-pointer min-h-[40px]"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-800" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Ссылка скопирована!' : 'Скопировать ссылку'}</span>
          </button>
        </div>
      </div>

      {/* Main Certificate Hero Card */}
      <div className="rounded-2xl border border-amber-300/80 bg-white overflow-hidden shadow-[0_12px_40px_-14px_rgba(217,119,6,0.22)]">
        <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] items-stretch">
          {/* Trophy Photograph */}
          <div className="relative bg-stone-100 flex items-center justify-center min-h-[300px] lg:min-h-full border-b lg:border-b-0 lg:border-r border-stone-200">
            {photoError ? (
              <div className="flex flex-col items-center justify-center p-10 text-center bg-gradient-to-b from-amber-50 to-stone-100 w-full h-full">
                <Trophy className="w-24 h-24 text-amber-500 mb-3" />
                <div className="font-display text-lg font-bold text-stone-800">
                  Кубок №{award.trophyNumber}
                </div>
              </div>
            ) : (
              <img
                src={TROPHY_PHOTO_PATH}
                alt={`Золотой кубок ученика ${award.studentName}`}
                referrerPolicy="no-referrer"
                onError={() => setPhotoError(true)}
                className="w-full h-full object-cover max-h-[420px] lg:max-h-none"
              />
            )}
          </div>

          {/* Award Summary & Results */}
          <div className="p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-4 border-b border-stone-100 pb-4">
                <div className="flex items-center gap-3">
                  <BrandLogo size="sm" />
                  <div>
                    <div className="font-display text-sm font-bold text-stone-900">
                      БҮРКІТ оқу орталығы
                    </div>
                    <div className="text-xs text-stone-500">
                      Сертификат достижения · {formattedDate}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-3 text-[11px] text-stone-600">
                      <a href="tel:87476950523" className="inline-flex items-center gap-1 font-mono hover:text-amber-700">
                        <Phone className="w-3 h-3 text-amber-600" />
                        <span>87476950523</span>
                      </a>
                      <a
                        href="https://wa.me/77476950523"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono hover:text-emerald-700"
                      >
                        <MessageCircle className="w-3 h-3 text-emerald-600" />
                        <span>WhatsApp: 87476950523</span>
                      </a>
                      <a
                        href="https://instagram.com/burkit_oku_ortalygy"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 hover:text-amber-700"
                      >
                        <Instagram className="w-3 h-3 text-amber-600" />
                        <span>@burkit_oku_ortalygy</span>
                      </a>
                    </div>
                  </div>
                </div>
                <div className="font-mono text-sm font-bold text-amber-700 tabular-nums">
                  Кубок №{award.trophyNumber}
                </div>
              </div>

              <h1 className="mt-5 font-display text-2xl sm:text-3xl font-bold text-stone-900 text-balance">
                {award.studentName}
              </h1>
              <p className="mt-1 text-sm text-stone-600">
                {award.studentGroup} · Набрано 100 баллов и вручён золотой кубок
              </p>

              {/* Structured Metrics Grid (all requested fields) */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 border-t border-stone-200 pt-5">
                <div>
                  <div className="text-xs text-stone-500">Пройденный уровень</div>
                  <div className="mt-0.5 font-display text-base font-bold text-stone-900">
                    {award.levelTitle}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-stone-500">Количество секунд · Ряды</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-stone-900 tabular-nums">
                    {award.speedSec.toFixed(1)} сек · {award.rows} рядов
                  </div>
                </div>

                <div>
                  <div className="text-xs text-stone-500">Правильных ответов и ошибок</div>
                  <div className="mt-0.5 flex items-center gap-3 font-mono text-base font-bold tabular-nums">
                    <span className="text-emerald-700">Верно: {award.correctCount}</span>
                    <span className="text-stone-300">/</span>
                    <span className="text-red-700">Ошибок: {award.wrongCount}</span>
                    <span className="text-xs font-sans font-normal text-stone-500">
                      ({accuracyPct}%)
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-stone-500">Снятые баллы за ошибки</div>
                  <div className="mt-0.5 font-mono text-base font-bold text-red-700 tabular-nums">
                    {award.deductedPoints > 0 ? `−${award.deductedPoints} баллов` : '0 баллов'}
                  </div>
                </div>
              </div>
            </div>

            {/* Final Result Banner */}
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50/70 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-medium text-amber-900">Итоговый результат</div>
                <div className="mt-0.5 font-display text-xl sm:text-2xl font-bold text-stone-900 tabular-nums">
                  {award.finalPoints} баллов · {award.totalTrophies}{' '}
                  {award.totalTrophies === 1
                    ? 'кубок'
                    : award.totalTrophies >= 2 && award.totalTrophies <= 4
                      ? 'кубка'
                      : 'кубков'}
                </div>
              </div>
              <Trophy className="w-9 h-9 text-amber-600 shrink-0" />
            </div>
          </div>
        </div>
      </div>

      {/* Solved Examples Table */}
      <div className="mt-8 rounded-2xl border border-stone-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-base sm:text-lg font-bold text-stone-900">
            Решённые примеры ({award.examples.length})
          </h2>
          <span className="text-xs text-stone-500">
            История заданий до вручения кубка
          </span>
        </div>

        {award.examples.length === 0 ? (
          <div className="p-8 text-center text-sm text-stone-500">
            Список примеров не прикреплён.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-600 font-medium">
                  <th className="py-3 px-4 w-12">№</th>
                  <th className="py-3 px-4">Пример</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Ответ ученика</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Верный ответ</th>
                  <th className="py-3 px-4 whitespace-nowrap">Результат</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {award.examples.map((ex, idx) => (
                  <tr key={idx} className="hover:bg-stone-50/70">
                    <td className="py-2.5 px-4 font-mono text-xs text-stone-400 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs sm:text-sm text-stone-900 tabular-nums">
                      {ex.expr}
                    </td>
                    <td
                      className={`py-2.5 px-4 text-right font-mono font-semibold tabular-nums ${
                        ex.ok ? 'text-stone-900' : 'text-red-700'
                      }`}
                    >
                      {ex.user}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono text-stone-700 tabular-nums">
                      {ex.ans}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {ex.ok ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Верно (+1)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700">
                          <XCircle className="w-3.5 h-3.5" />
                          Ошибка (−2)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
