"use client";

import { useState } from "react";
import { Emoji } from "@/components/shared/emoji";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/use-translation";
import { cn } from "@/lib/utils";
import { CHILD_PICTURES, type Child } from "@/store/children-store";

const MAX_NAME_LENGTH = 14;

export function ChildForm({
  child,
  onSave,
  onCancel,
  onRemove,
}: {
  /** Leave out to add a new child. */
  child?: Child;
  onSave: (name: string, art: string) => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const [name, setName] = useState(child?.name ?? "");
  const [art, setArt] = useState<string>(child?.art ?? CHILD_PICTURES[1]);
  const t = useTranslation();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) onSave(name.trim(), art);
      }}
      className="panel-3d mx-auto flex w-full max-w-md flex-col gap-4 rounded-3xl p-5"
    >
      <label className="flex flex-col gap-2 font-display text-lg font-bold">
        {t("children.name")}
        <input
          value={name}
          onChange={(event) => setName(event.target.value.slice(0, MAX_NAME_LENGTH))}
          autoComplete="off"
          className="h-12 rounded-2xl border-2 border-border bg-background px-4 text-xl outline-none focus-visible:border-ring"
        />
      </label>
      <p className="text-sm font-semibold text-muted-foreground">{t("children.private")}</p>
      <div role="radiogroup" aria-label={t("children.picture")} className="grid grid-cols-5 gap-2">
        {CHILD_PICTURES.map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={art === option}
            aria-label={option}
            onClick={() => setArt(option)}
            className={cn(
              "flex aspect-square items-center justify-center rounded-2xl border-4 border-transparent bg-secondary text-4xl leading-none active:scale-95",
              art === option && "border-success",
            )}
          >
            <Emoji>{option}</Emoji>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" size="kid" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" variant="success" size="kid" disabled={!name.trim()}>
          {t("children.save")}
        </Button>
      </div>
      {onRemove && (
        <button type="button" onClick={onRemove} className="h-11 font-bold text-destructive">
          {t("children.remove")}
        </button>
      )}
    </form>
  );
}
