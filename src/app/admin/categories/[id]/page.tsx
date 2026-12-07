import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import CategoryForm from "@/components/admin/CategoryForm";
import { updateCategory } from "@/actions/admin";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props) {
  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id }, select: { name: true } });
  return { title: category ? `${category.name} засах` : "Ангилал засах" };
}

export default async function EditCategoryPage({ params }: Props) {
  const { id } = await params;
  const category = await prisma.category.findUnique({ where: { id } });

  if (!category) notFound();

  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">{category.name}</h1>
          <p className="mt-2 text-sm text-stone">Ангиллын мэдээлэл засах.</p>
        </div>
        <Link href="/admin/categories" className="link-quiet text-sm">
          Буцах
        </Link>
      </div>

      <CategoryForm
        action={updateCategory}
        initial={{
          id: category.id,
          name: category.name,
          description: category.description,
          image: category.image,
          isActive: category.isActive,
        }}
      />
    </>
  );
}
