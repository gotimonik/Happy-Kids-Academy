"use client";

import { PetAvatar } from "@/features/pet/pet-avatar";
import { useTranslation } from "@/lib/i18n/use-translation";
import { getPetKind, isPetBedtime } from "@/lib/pet/pets";
import { useStoreHydrated } from "@/lib/use-store-hydrated";
import { usePetStore } from "@/store/pet-store";
import { FeatureCard } from "./feature-cards";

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
    <FeatureCard
      href="/pet"
      art={hasPet ? <PetAvatar kind={kind} wearing={wearing} asleep={asleep} /> : "🐣"}
      color={hasPet ? getPetKind(kind).color : "#E8740C"}
      title={hasPet ? name : t("pet.title")}
      subtitle={hasPet ? (asleep ? t("pet.sleeping") : t("pet.hello")) : t("pet.choose")}
    />
  );
}
