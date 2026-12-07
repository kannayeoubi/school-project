import Link from "next/link";
import CategoryForm from "@/components/admin/CategoryForm";
import { createCategory } from "@/actions/admin";

export const metadata = { title: "Шинэ ангилал" };

export default function NewCategoryPage() {
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl">Шинэ ангилал</h1>
        <Link href="/admin/categories" className="link-quiet text-sm">
          Буцах
        </Link>
      </div>

      <CategoryForm action={createCategory} />
    </>
  );
}
