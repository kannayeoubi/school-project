import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="wrap">
        <div className="glass mx-auto max-w-md p-10 text-center">
          <p className="text-[13px] uppercase tracking-[0.18em] text-stone">404</p>
          <h1 className="mt-4">Хуудас олдсонгүй</h1>
          <p className="mx-auto mt-6 text-stone">
            Таны хайсан хуудас байхгүй эсвэл зөөгдсөн байна.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-solid">
              Нүүр хуудас
            </Link>
            <Link href="/menu" className="btn btn-line">
              Меню үзэх
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
