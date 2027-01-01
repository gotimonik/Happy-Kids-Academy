"use client";

import { useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Button } from "@/components/ui/button";
import { playFanfare } from "@/lib/audio/sounds";
import { useTranslation } from "@/lib/i18n/use-translation";
import { getPetKind, PET_KINDS } from "@/lib/pet/pets";
import { cn } from "@/lib/utils";
import { usePetStore } from "@/store/pet-store";

const MAX_NAME_LENGTH = 12;

/** Choosing a pet: tap a picture, then tap a name. Typing one is optional, so no reading or spelling is needed. */
export function AdoptPet({ onDone }: { onDone: () => void }) {
  const currentKind = usePetStore((state) => state.kind);
  const currentName = usePetStore((state) => state.name);
  const adopt = usePetStore((state) => state.adopt);
  const [kind, setKind] = useState<string | null>(currentKind);
  const [name, setName] = useState(currentName);
  const t = useTranslation();
  const pet = kind ? getPetKind(kind) : null;

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <h2 className="text-center font-display text-2xl font-bold">{t("pet.choose")}</h2>
      <div className="stagger-in grid grid-cols-3 gap-3" role="radiogroup" aria-label={t("pet.choose")}>
        {PET_KINDS.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={kind === option.id}
            aria-label={option.id}
            onClick={() => {
              setKind(option.id);
              setName(option.suggestedNames[0] ?? "");
            }}
            className={cn(
              "tilt-3d panel-3d flex aspect-square items-center justify-center rounded-3xl border-4 border-transparent text-7xl leading-none",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              kind === option.id && "border-success",
            )}
          >
            <Emoji className="drop-3d">{option.art}</Emoji>
          </button>
        ))}
      </div>

      {pet && (
        <div className="panel-3d animate-pop flex flex-col items-center gap-3 rounded-3xl p-4">
          <p className="font-display text-xl font-bold">{t("pet.nameIt")}</p>
          <div className="flex flex-wrap justify-center gap-2">
            {pet.suggestedNames.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                aria-pressed={name === suggestion}
                onClick={() => setName(suggestion)}
                className={cn(
                  "h-10 rounded-full px-4 text-base font-extrabold transition-transform active:scale-95",
                  name === suggestion ? "bg-primary text-primary-foreground" : "bg-secondary",
                )}
              >
                {suggestion}
              </button>
            ))}
          </div>
          <input
            value={name}
            onChange={(event) => setName(event.target.value.slice(0, MAX_NAME_LENGTH))}
            aria-label={t("pet.nameIt")}
            autoComplete="off"
            className="h-12 w-full max-w-60 rounded-2xl border-2 border-border bg-background text-center font-display text-xl font-bold outline-none focus-visible:border-ring"
          />
          <Button
            type="button"
            size="kid"
            variant="success"
            className="w-full max-w-60"
            disabled={name.trim() === ""}
            onClick={() => {
              adopt(pet.id, name.trim());
              playFanfare();
              onDone();
            }}
          >
            {t("streak.welcomeButton")}
          </Button>
        </div>
      )}
    </div>
  );
}
