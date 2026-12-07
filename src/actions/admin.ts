"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { SITE_IMAGE_DEFAULTS } from "@/lib/settings";
import { categorySchema } from "@/lib/validations/category";
import { foodSchema } from "@/lib/validations/food";
import { updateOrderStatusSchema } from "@/lib/validations/order";
import { getUploadedFile, saveImageUpload } from "@/lib/uploads";

export type FormState = { error?: string };

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "ADMIN") redirect("/");
  return session;
}

function errorMessage(issues: { message?: string }[]) {
  return issues[0]?.message ?? "Мэдээлэл буруу байна";
}

export async function createFood(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const parsed = foodSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: errorMessage(parsed.error.issues) };

  const upload = await saveImageUpload(getUploadedFile(formData), "foods");
  if (upload.error) return { error: upload.error };

  const { image, ...data } = parsed.data;
  try {
    await prisma.food.create({
      data: { ...data, image: upload.path ?? (image || null), isAvailable: formData.get("isAvailable") === "on" },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return { error: "Сонгосон ангилал олдсонгүй" };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin/foods");
  redirect("/admin/foods");
}

export async function updateFood(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Хоол олдсонгүй" };

  const parsed = foodSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: errorMessage(parsed.error.issues) };

  const upload = await saveImageUpload(getUploadedFile(formData), "foods");
  if (upload.error) return { error: upload.error };

  const { image, ...data } = parsed.data;
  try {
    await prisma.food.update({
      where: { id },
      data: { ...data, image: upload.path ?? (image || null), isAvailable: formData.get("isAvailable") === "on" },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") return { error: "Хоол олдсонгүй" };
      if (error.code === "P2003") return { error: "Сонгосон ангилал олдсонгүй" };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath(`/menu/${id}`);
  revalidatePath("/admin/foods");
  redirect("/admin/foods");
}

export async function deleteFood(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  try {
    await prisma.food.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return;
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath(`/menu/${id}`);
  revalidatePath("/admin/foods");
}

export async function createCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: errorMessage(parsed.error.issues) };

  const upload = await saveImageUpload(getUploadedFile(formData), "categories");
  if (upload.error) return { error: upload.error };

  try {
    await prisma.category.create({
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        image: upload.path ?? (parsed.data.image || null),
        isActive: formData.get("isActive") === "on",
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Энэ нэртэй ангилал аль хэдийн байна" };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function updateCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Ангилал олдсонгүй" };

  const parsed = categorySchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: errorMessage(parsed.error.issues) };

  const upload = await saveImageUpload(getUploadedFile(formData), "categories");
  if (upload.error) return { error: upload.error };

  try {
    await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        description: parsed.data.description || null,
        image: upload.path ?? (parsed.data.image || null),
        isActive: formData.get("isActive") === "on",
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2025") return { error: "Ангилал олдсонгүй" };
      if (error.code === "P2002") return { error: "Энэ нэртэй ангилал аль хэдийн байна" };
    }
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const foodCount = await prisma.food.count({ where: { categoryId: id } });
  if (foodCount > 0) {
    redirect(
      `/admin/categories?error=${encodeURIComponent(
        `Энэ ангилалд ${foodCount} хоол байгаа тул устгах боломжгүй. Эхлээд хоолуудыг устгана уу.`
      )}`
    );
  }

  try {
    await prisma.category.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return;
    throw error;
  }

  revalidatePath("/");
  revalidatePath("/menu");
  revalidatePath("/admin/categories");
}

export async function updateOrderStatus(formData: FormData) {
  await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    redirect(`/admin/orders?error=${encodeURIComponent("Захиалгын төлөв буруу байна")}`);
  }

  try {
    await prisma.order.update({ where: { id: parsed.data.orderId }, data: { status: parsed.data.status } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      redirect(`/admin/orders?error=${encodeURIComponent("Захиалга олдсонгүй")}`);
    }
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/orders");
}

export async function markOrderPaid(formData: FormData) {
  await requireAdmin();

  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;

  try {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        paymentStatus: "PAID",
        paidAt: new Date(),
        paymentReference: `CASH-${Date.now().toString(36).toUpperCase()}`,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return;
    throw error;
  }

  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/orders");
}

function resolveSiteImage(
  uploadPath: string | undefined,
  raw: FormDataEntryValue | null,
  fallback: string
): { value?: string; error?: string } {
  if (uploadPath) return { value: uploadPath };

  const value = typeof raw === "string" ? raw.trim() : "";
  if (!value) return { value: fallback };
  if (value.startsWith("/") || /^https?:\/\//i.test(value)) return { value };

  return { error: "Зургийн зам /images/... эсвэл https:// URL байх ёстой" };
}

export async function updateSiteImages(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const heroUpload = await saveImageUpload(getUploadedFile(formData, "heroFile"), "site");
  if (heroUpload.error) return { error: `Нүүр зураг: ${heroUpload.error}` };

  const aboutUpload = await saveImageUpload(getUploadedFile(formData, "aboutFile"), "site");
  if (aboutUpload.error) return { error: `"Бидний тухай" зураг: ${aboutUpload.error}` };

  const hero = resolveSiteImage(heroUpload.path, formData.get("heroImage"), SITE_IMAGE_DEFAULTS.heroImage);
  if (hero.error) return { error: `Нүүр зураг: ${hero.error}` };

  const about = resolveSiteImage(aboutUpload.path, formData.get("aboutImage"), SITE_IMAGE_DEFAULTS.aboutImage);
  if (about.error) return { error: `"Бидний тухай" зураг: ${about.error}` };

  const heroValue = hero.value ?? SITE_IMAGE_DEFAULTS.heroImage;
  const aboutValue = about.value ?? SITE_IMAGE_DEFAULTS.aboutImage;

  await prisma.$transaction([
    prisma.setting.upsert({
      where: { key: "heroImage" },
      update: { value: heroValue },
      create: { key: "heroImage", value: heroValue },
    }),
    prisma.setting.upsert({
      where: { key: "aboutImage" },
      update: { value: aboutValue },
      create: { key: "aboutImage", value: aboutValue },
    }),
  ]);

  revalidatePath("/");
  revalidatePath("/admin/settings");
  redirect("/admin/settings");
}
