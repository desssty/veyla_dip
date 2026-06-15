// app/about/page.tsx
export const metadata = {
  title: "О нас — VEYLA",
};

export default function AboutPage() {
  return (
    <main className="pt-24 md:pt-32 pb-20 min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-center text-sm md:text-base uppercase tracking-[0.4em] mb-16 md:mb-20">
          О нас
        </h1>

        <div className="flex flex-col gap-7 text-sm md:text-base leading-relaxed text-neutral-700 tracking-wide">
          <p>
            Для VEYLA красота — это не только стремление к совершенству. Это
            игра и обольщение, предвкушение неожиданного. Героиня VEYLA украшает
            себя самой роскошной драгоценностью — красотой своей личности.
            Единственная. Всегда разная. Уникальная.
          </p>

          <p>
            Бренд VEYLA — это симбиоз сложного кроя и исключительно ручной
            работы. Классицизм в сочетании с экстравагантностью, безупречная
            элегантность и тонкое чувство современности.
          </p>

          <p>
            Главными атрибутами марки являются изящные силуэты, подчёркнутые
            линии плеч, талии и бёдер, сложные конструкции, декорированные
            ручной вышивкой и натуральными тканями высочайшего качества.
          </p>

          <p>Источником вдохновения для нас являются женщины.</p>

          <p>
            Их красота, женственность и характер отражены в силуэтах и крое,
            харизма и темперамент — в материалах и деталях каждой коллекции.
          </p>

          <p>
            Стилистами Spirit Book и Lookbook бренда всегда являются дизайнеры
            VEYLA — команда, для которой каждая вещь — это история, рассказанная
            тканью, светом и движением.
          </p>
        </div>

        <div className="mt-24 text-center text-xs text-neutral-500 tracking-wider">
          © {new Date().getFullYear()} VEYLA. Все права защищены.
        </div>
      </div>
    </main>
  );
}
