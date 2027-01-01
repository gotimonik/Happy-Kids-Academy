"use client";

import type { CSSProperties } from "react";
import { Emoji } from "@/components/shared/emoji";
import { StaticLink as Link } from "@/components/shared/static-link";
import { PetAvatar } from "@/features/pet/pet-avatar";
import { useTranslation } from "@/lib/i18n/use-translation";
import { getPetKind, isPetBedtime } from "@/lib/pet/pets";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { usePetStore } from "@/store/pet-store";

/** The pet waiting on Home, or an invitation to choose one. */
export function PetCard() {
  const hydrated = useStoreHydrated(usePetStore);
  const kind = usePetStore((state) => state.kind);
  const name = usePetStore((state) => state.name);
  const wearing = usePetStore((state) => state.wearing);
  const t = useTranslation();
  const hasPet = hydrated && kind !== null;
  const asleep = hasPet && isPetBedtime();

  return (
    <Link
      href="/pet"
      className="tilt-3d block-3d flex items-center gap-3 rounded-3xl px-3.5 py-2.5 text-white"
      style={{ "--block": hasPet ? getPetKind(kind).color : "#E8740C" } as CSSProperties}
    >
      <span aria-hidden="true" className="float-3d -my-3 text-[4.25rem] leading-none">
        {hasPet ? <PetAvatar kind={kind} wearing={wearing} asleep={asleep} /> : <Emoji className="drop-3d">🐣</Emoji>}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-xl font-bold leading-tight">
          {hasPet ? name : t("pet.title")}
        </span>
        <span className="mt-0.5 inline-block rounded-2xl rounded-bl-sm bg-white px-3 py-1 text-sm font-extrabold text-slate-800">
          {hasPet ? (asleep ? t("pet.sleeping") : t("pet.hello")) : t("pet.choose")}
        </span>
      </span>
    </Link>
  );
}
