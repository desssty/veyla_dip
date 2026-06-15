// app/contacts/page.tsx
export const metadata = {
  title: "Контакты — VEYLA",
};

export default function ContactsPage() {
  return (
    <main className="pt-24 md:pt-32 pb-20 min-h-screen bg-white text-black">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-center text-sm md:text-base uppercase tracking-[0.4em] mb-16 md:mb-20">
          Свяжитесь с нами
        </h1>

        <div className="flex flex-col items-center gap-10 md:gap-12 text-center">
          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Главный офис
            </p>
            <p className="text-sm md:text-base text-neutral-800 tracking-wide">
              Россия, Ижевск, ул. Пушкинская, 247
            </p>
            <p className="text-sm md:text-base text-neutral-600 tracking-wide">
              Пн – Пт с 10:00 до 20:00
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Телефон
            </p>
            <p className="text-sm md:text-base text-neutral-800 tracking-wide">
              +7 (3412) 55-12-34
            </p>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Email
            </p>
            <a
              href="mailto:info@veyla.ru"
              className="text-sm md:text-base text-neutral-800 tracking-wide hover:opacity-60 transition"
            >
              info@veyla.ru
            </a>
            <a
              href="mailto:press@veyla.ru"
              className="text-sm md:text-base text-neutral-800 tracking-wide hover:opacity-60 transition"
            >
              press@veyla.ru
            </a>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs uppercase tracking-[0.3em] text-neutral-500">
              Отдел продаж
            </p>
            <a
              href="mailto:sales@veyla.ru"
              className="text-sm md:text-base text-neutral-800 tracking-wide hover:opacity-60 transition"
            >
              sales@veyla.ru
            </a>
          </div>
        </div>

        <div className="mt-24 text-center text-xs text-neutral-500 tracking-wider">
          © {new Date().getFullYear()} VEYLA. Все права защищены.
        </div>
      </div>
    </main>
  );
}
