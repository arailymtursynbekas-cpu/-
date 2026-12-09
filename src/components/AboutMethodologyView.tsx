import React from 'react';
import { ArrowRight, Instagram, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface AboutMethodologyViewProps {
  onGoToTrainer: () => void;
}

export const AboutMethodologyView: React.FC<AboutMethodologyViewProps> = ({
  onGoToTrainer,
}) => {
  return (
    <section className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-5 border-b border-stone-200 pb-6">
        <BrandLogo size="lg" />
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">
            БҮРКІТ оқу орталығы · Методика обучения на абакусе
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-stone-600 max-w-2xl">
            Краткое руководство для учеников и преподавателей по этапам освоения соробана, подбору
            темпа и работе с флеш-картами.
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-stone-700">
            <a
              href="tel:87476950523"
              className="inline-flex items-center gap-1.5 font-mono font-medium hover:text-amber-700"
            >
              <Phone className="w-3.5 h-3.5 text-amber-600" />
              <span>87476950523</span>
            </a>
            <a
              href="https://wa.me/77476950523"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-mono font-medium hover:text-emerald-700"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>WhatsApp: 87476950523</span>
            </a>
            <a
              href="https://instagram.com/burkit_oku_ortalygy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-amber-700"
            >
              <Instagram className="w-3.5 h-3.5 text-amber-600" />
              <span>Instagram: @burkit_oku_ortalygy</span>
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-stone-900">
            01. Прямой счёт (Простые примеры)
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Первый этап: ребёнок прибавляет и вычитает числа, перемещая только доступные косточки в
            пределах одной спицы без перехода через 5 и 10. В тренажёре алгоритм гарантирует, что
            каждый шаг выполняется прямым движением пальцев.
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-stone-900">
            02. Маленькие друзья (Формула 5)
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Когда нижних косточек не хватает, подключается верхняя «пятёрка»: +4 = +5 − 1, +3 = +5
            − 2, +2 = +5 − 3, +1 = +5 − 4. Аналогично при вычитании: −4 = −5 + 1 и так далее.
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-stone-900">
            03. Большие друзья (Формула 10 + и 10 −)
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            Переход через десяток с опорой на соседнюю левую спицу. Например, +8 = +10 − 2 при
            сложении и −8 = −10 + 2 при вычитании.
          </p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-stone-900">
            04. Флеш-карты и Флеш-анзан
          </h2>
          <p className="mt-2 text-sm text-stone-600 leading-relaxed">
            В настройках каждого режима можно выбрать отображение косточками абакуса, чтобы ребёнок
            учился мгновенно считывать образ числа. Рекомендуем снижать интервал с 1.5 сек до 0.3
            сек постепенно после достижения точности 85%+.
          </p>
        </div>
      </div>

      <div className="mt-8">
        <button
          type="button"
          onClick={onGoToTrainer}
          className="inline-flex items-center gap-2 rounded-lg bg-[#F7B940] hover:bg-[#F3AA22] px-6 py-3 font-display text-sm font-bold text-stone-900 cursor-pointer"
        >
          <span>Перейти к тренировке</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
