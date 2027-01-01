"use client";

import { Capacitor } from "@capacitor/core";
import { Download, Printer } from "lucide-react";
import { useEffect, useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Skeleton } from "@/components/shared/skeleton-card";
import { StaticLink as Link } from "@/components/shared/static-link";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useActiveChild } from "@/features/children/use-active-child";
import { useTranslation } from "@/lib/i18n/use-translation";
import { CERTIFICATE_FILENAME, CERTIFICATE_STARS, renderCertificate } from "@/lib/rewards/certificate";
import { saveImageToDevice } from "@/lib/save-image-to-device";
import { useOnDevice } from "@/lib/use-on-device";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { useChildrenStore, type Child } from "@/store/children-store";
import { selectLevel, selectTotalStars, useProgressStore } from "@/store/progress-store";
import { useSettingsStore } from "@/store/settings-store";
import { LANGUAGE_LOCALES } from "@/types/settings";

/** Asked only once: afterwards the name comes from the child's profile. */
function NameForm({ child }: { child: Child }) {
  const edit = useChildrenStore((state) => state.edit);
  const [name, setName] = useState("");
  const t = useTranslation();
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) edit(child.id, name.trim(), child.art);
      }}
      className="panel-3d mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl p-5 text-center"
    >
      <span aria-hidden="true" className="text-7xl leading-none">
        <Emoji className="drop-3d">🎓</Emoji>
      </span>
      <label className="flex flex-col gap-2 font-display text-xl font-bold">
        {t("certificate.whose")}
        <input
          value={name}
          onChange={(event) => setName(event.target.value.slice(0, 14))}
          autoComplete="off"
          className="h-13 rounded-2xl border-2 border-border bg-background px-4 text-center text-2xl outline-none focus-visible:border-ring"
        />
      </label>
      <p className="text-sm font-semibold text-muted-foreground">{t("children.private")}</p>
      <Button type="submit" variant="success" size="kid" disabled={!name.trim()}>
        {t("certificate.make")}
      </Button>
    </form>
  );
}

function Certificate({ name }: { name: string }) {
  const level = useProgressStore(selectLevel);
  const stars = useProgressStore(selectTotalStars);
  const language = useSettingsStore((state) => state.language);
  const t = useTranslation();
  const [image, setImage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  // Phones' built-in web views can't print; there the picture goes through the share sheet, which can.
  const canPrint = useOnDevice(() => !Capacitor.isNativePlatform() && "print" in window, false);

  useEffect(() => {
    let cancelled = false;
    renderCertificate({
      name,
      heading: t("certificate.heading"),
      presentedTo: t("certificate.presentedTo"),
      reason: t("certificate.reason", { stars, level }),
      date: new Intl.DateTimeFormat(LANGUAGE_LOCALES[language], { dateStyle: "long" }).format(new Date()),
    })
      .then((url) => !cancelled && setImage(url))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [name, stars, level, language, t]);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-5">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- drawn on the device
        <img
          src={image}
          alt={`${t("certificate.heading")}: ${name}. ${t("certificate.reason", { stars, level })}`}
          className="print-page animate-pop w-full rounded-2xl shadow-xl"
        />
      ) : (
        <Skeleton className="aspect-[1754/1240] w-full rounded-2xl" />
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <Button
          type="button"
          variant="success"
          size="kid"
          disabled={!image}
          onClick={async () => {
            if (image) setFailed((await saveImageToDevice(image, CERTIFICATE_FILENAME)) === false);
          }}
        >
          <Download className="size-6" aria-hidden="true" />
          {t("certificate.save")}
        </Button>
        {canPrint && (
          <Button type="button" variant="outline" size="kid" disabled={!image} onClick={() => window.print()}>
            <Printer className="size-6" aria-hidden="true" />
            {t("certificate.print")}
          </Button>
        )}
      </div>
      {failed && (
        <p role="alert" className="text-center font-bold text-destructive">
          {t("certificate.failed")}
        </p>
      )}
    </div>
  );
}

export function CertificatePageClient() {
  const stars = useProgressStore(selectTotalStars);
  const hydrated = useStoreHydrated(useProgressStore);
  const settingsHydrated = useStoreHydrated(useSettingsStore);
  const child = useActiveChild();
  const t = useTranslation();

  if (!hydrated || !settingsHydrated || !child) {
    return <Skeleton className="mx-auto aspect-[1754/1240] w-full max-w-2xl rounded-2xl" />;
  }
  if (stars < CERTIFICATE_STARS) {
    return (
      <div className="panel-3d mx-auto flex w-full max-w-md flex-col items-center gap-4 rounded-3xl p-6 text-center">
        <span aria-hidden="true" className="text-8xl leading-none">
          <Emoji className="drop-3d">🎓</Emoji>
        </span>
        <p className="font-display text-xl font-bold">
          {t("certificate.locked", { count: CERTIFICATE_STARS - stars })}
        </p>
        <Progress
          value={(stars / CERTIFICATE_STARS) * 100}
          className="h-4"
          aria-label={`${stars} / ${CERTIFICATE_STARS}`}
        />
        <Button asChild variant="success" size="kid" className="w-full">
          <Link href="/">{t("adventure.go")}</Link>
        </Button>
      </div>
    );
  }
  return child.name ? <Certificate name={child.name} /> : <NameForm child={child} />;
}
