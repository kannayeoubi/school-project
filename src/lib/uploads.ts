import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/gif": ".gif",
};

export type ImageFolder = "foods" | "categories" | "site";
export type UploadResult = { path?: string; error?: string };

export function getUploadedFile(formData: FormData, field = "imageFile"): File | null {
  const value = formData.get(field);
  return typeof value === "object" && value !== null && "arrayBuffer" in value ? (value as File) : null;
}

export async function saveImageUpload(file: File | null, folder: ImageFolder): Promise<UploadResult> {
  if (!file || file.size === 0) return {};

  if (file.size > MAX_IMAGE_BYTES) {
    return { error: "Зургийн хэмжээ 5MB-аас бага байх ёстой" };
  }

  const extension = EXTENSIONS[file.type];
  if (!extension) {
    return { error: "Зөвхөн JPG, PNG, WEBP, AVIF эсвэл GIF зураг оруулна уу" };
  }

  const directory = path.join(process.cwd(), "public", "images", folder);
  await mkdir(directory, { recursive: true });

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(directory, filename), buffer);

  return { path: `/images/${folder}/${filename}` };
}
