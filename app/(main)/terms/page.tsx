// app/terms/page.tsx
export const metadata = {
  title: "Пользовательское соглашение — VEYLA",
};

export default function TermsPage() {
  return (
    <main className="pt-24 md:pt-32 pb-20 min-h-screen bg-white text-black">
      <div className="max-w-3xl mx-auto px-6">
        <h1 className="text-center text-sm md:text-base uppercase tracking-[0.4em] mb-16 md:mb-20">
          Пользовательское соглашение
        </h1>

        <div className="flex flex-col gap-8 text-sm md:text-base leading-relaxed text-neutral-700 tracking-wide">
          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              1. Общие положения
            </h2>
            <p>
              Настоящее Пользовательское соглашение (далее — Соглашение)
              регулирует отношения между владельцем сайта VEYLA (далее —
              Администрация) и пользователем сети Интернет (далее —
              Пользователь), посещающим и использующим сайт.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              2. Предмет соглашения
            </h2>
            <p>
              Администрация предоставляет Пользователю право на использование
              сайта в целях ознакомления с ассортиментом, оформления заказов и
              получения информации о бренде VEYLA.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              3. Права и обязанности сторон
            </h2>
            <p>
              Пользователь обязуется не нарушать работоспособность сайта, не
              использовать его в противоправных целях, предоставлять достоверные
              данные при регистрации и оформлении заказов.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              4. Конфиденциальность
            </h2>
            <p>
              Администрация обязуется обеспечить сохранность персональных данных
              Пользователя и не передавать их третьим лицам, за исключением
              случаев, предусмотренных законодательством Российской Федерации.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              5. Интеллектуальная собственность
            </h2>
            <p>
              Все материалы сайта, включая дизайн, тексты, фотографии и
              графические элементы, являются собственностью бренда VEYLA и
              охраняются законом об авторском праве.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              6. Ответственность
            </h2>
            <p>
              Администрация не несёт ответственности за временные технические
              сбои, перерывы в работе сайта, а также за действия третьих лиц,
              приведшие к нарушению прав Пользователя.
            </p>
          </section>

          <section>
            <h2 className="text-xs uppercase tracking-[0.3em] text-black mb-3">
              7. Заключительные положения
            </h2>
            <p>
              Администрация оставляет за собой право вносить изменения в
              настоящее Соглашение в одностороннем порядке. Продолжение
              использования сайта означает согласие Пользователя с актуальной
              редакцией Соглашения.
            </p>
          </section>
        </div>

        <div className="mt-24 text-center text-xs text-neutral-500 tracking-wider">
          © {new Date().getFullYear()} VEYLA. Все права защищены.
        </div>
      </div>
    </main>
  );
}
