import SiteSettingsForm from "@/components/admin/SiteSettingsForm";
import { getSiteImages } from "@/lib/settings";

export const metadata = { title: "Сайтын зураг" };

export default async function AdminSettingsPage() {
  const images = await getSiteImages();

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl">Сайтын зураг</h1>
        <p className="mt-2 text-sm text-stone">Нүүр болон &quot;Бидний тухай&quot; хэсгийн зургийг солино.</p>
      </div>

      <SiteSettingsForm images={images} />
    </>
  );
}
