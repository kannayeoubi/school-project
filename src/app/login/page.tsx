import Link from "next/link";
import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Нэвтрэх",
  description: "Үманомэ бүртгэлдээ нэвтэрч захиалгаа хянаарай.",
};

type Props = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;
  const safeCallbackUrl =
    callbackUrl &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//") &&
    !callbackUrl.startsWith("/\\")
      ? callbackUrl
      : "/";

  return (
    <section className="section">
      <div className="wrap">
        <div className="glass mx-auto max-w-md p-8 lg:p-10">
          <h1 className="text-center">Тавтай морил</h1>
          <p className="mx-auto mt-5 max-w-sm text-center text-sm text-stone">
            Захиалга хийх, захиалгын түүхээ харахын тулд нэвтэрнэ үү.
          </p>

          <LoginForm callbackUrl={safeCallbackUrl} />

          <p className="mt-8 text-center text-sm text-stone">
            <Link href="/menu" className="link-quiet">
              Меню үзэх
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
