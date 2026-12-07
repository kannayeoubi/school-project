"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { updateSiteImages, type FormState } from "@/actions/admin";
import ImageField from "@/components/admin/ImageField";

type Props = {
  images: { heroImage: string; aboutImage: string };
};

export default function SiteSettingsForm({ images }: Props) {
  const [state, formAction, pending] = useActionState(updateSiteImages, {} as FormState);
  const [heroBusy, setHeroBusy] = useState(false);
  const [aboutBusy, setAboutBusy] = useState(false);
  const busy = heroBusy || aboutBusy;

  return (
    <form action={formAction} className="max-w-2xl space-y-6">
      <section className="glass p-6 lg:p-8">
        <h2 className="text-xl">Нүүр хуудасны зураг</h2>
        <p className="mt-1 text-sm text-stone">Hero хэсэгт томоор харагдана.</p>
        <div className="mt-5">
          <ImageField
            initialSrc={images.heroImage}
            alt="Нүүр хуудасны зураг"
            fileField="heroFile"
            pathField="heroImage"
            placeholder="/images/hero.jpg"
            previewClassName="h-32 w-24"
            onBusyChange={setHeroBusy}
          />
        </div>
      </section>

      <section className="glass p-6 lg:p-8">
        <h2 className="text-xl">&quot;Бидний тухай&quot; зураг</h2>
        <p className="mt-1 text-sm text-stone">Нүүр хуудасны &quot;Бидний тухай&quot; хэсэгт харагдана.</p>
        <div className="mt-5">
          <ImageField
            initialSrc={images.aboutImage}
            alt="Бидний тухай зураг"
            fileField="aboutFile"
            pathField="aboutImage"
            placeholder="/images/about.jpg"
            previewClassName="h-32 w-24"
            onBusyChange={setAboutBusy}
          />
        </div>
      </section>

      {state.error && (
        <p role="alert" className="border border-clay/40 bg-clay/5 px-4 py-3 text-sm text-clay">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn btn-solid" disabled={pending || busy}>
          {pending ? "Хадгалж байна..." : busy ? "Зургийг бэлтгэж байна..." : "Хадгалах"}
        </button>
        <Link href="/admin" className="link-quiet text-sm">
          Болих
        </Link>
      </div>
    </form>
  );
}
