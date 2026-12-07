import { prisma } from "@/lib/prisma";

export const SITE_IMAGE_DEFAULTS = {
  heroImage: "/images/hero.jpg",
  aboutImage: "/images/about.jpg",
} as const;

export type SiteImageKey = keyof typeof SITE_IMAGE_DEFAULTS;

export type SiteImages = Record<SiteImageKey, string>;

export async function getSiteImages(): Promise<SiteImages> {
  const rows = await prisma.setting.findMany({
    where: { key: { in: Object.keys(SITE_IMAGE_DEFAULTS) } },
  });
  const values = Object.fromEntries(rows.map((row) => [row.key, row.value]));

  return {
    heroImage: values.heroImage || SITE_IMAGE_DEFAULTS.heroImage,
    aboutImage: values.aboutImage || SITE_IMAGE_DEFAULTS.aboutImage,
  };
}
