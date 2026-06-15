// app/stores/page.tsx
export const metadata = {
  title: "Магазины — VEYLA",
};

const stores = [
  {
    name: "VEYLA FLAGSHIP",
    address: "Россия, Ижевск, ул. Пушкинская, 247",
    phone: "+7 (3412) 55-12-34",
    site: "veyla.ru",
  },
  {
    name: "VEYLA CENTRAL",
    address: "Россия, Ижевск, ул. Карла Маркса, 130",
    phone: "+7 (3412) 55-43-21",
    site: "veyla.ru",
  },
  {
    name: "VEYLA BOUTIQUE",
    address: "Россия, Ижевск, ул. Советская, 8",
    phone: "+7 (3412) 77-65-43",
    site: "veyla.ru",
  },
  {
    name: "VEYLA STUDIO",
    address: "Россия, Ижевск, ул. Ленина, 21",
    phone: "+7 (3412) 33-22-11",
    site: "veyla.ru",
  },
];

export default function StoresPage() {
  return (
    <main className="pt-24 md:pt-32 pb-20 min-h-screen bg-white text-black">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-center text-sm md:text-base uppercase tracking-[0.4em] mb-16 md:mb-20">
          Магазины
        </h1>

        <div className="flex flex-col gap-14 md:gap-16">
          {stores.map((store) => (
            <div
              key={store.name}
              className="flex flex-col items-center text-center gap-2"
            >
              <h2 className="text-sm md:text-base uppercase tracking-[0.3em] mb-2">
                {store.name}
              </h2>
              <p className="text-sm md:text-base text-neutral-700 tracking-wide">
                {store.address}
              </p>
              <p className="text-sm md:text-base text-neutral-700 tracking-wide">
                {store.phone}
              </p>
              <p className="text-sm md:text-base text-neutral-500 tracking-wide">
                {store.site}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-24 text-center text-xs text-neutral-500 tracking-wider">
          © {new Date().getFullYear()} VEYLA. Все права защищены.
        </div>
      </div>
    </main>
  );
}
