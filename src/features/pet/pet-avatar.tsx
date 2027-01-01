"use client";

import { Emoji } from "@/components/shared/emoji";
import { getPetKind, OUTFITS } from "@/lib/pet/pets";

/** The pet with its hat on. Sized by the surrounding font size, like an emoji. */
export function PetAvatar({ kind, wearing, asleep = false }: { kind: string; wearing: string | null; asleep?: boolean }) {
  const pet = getPetKind(kind);
  const outfit = OUTFITS.find((item) => item.id === wearing);
  return (
    <span aria-hidden="true" className="relative inline-block leading-none">
      <span className={asleep ? "block rotate-12" : "block"}>
        <Emoji className="drop-3d">{pet.art}</Emoji>
        {outfit && (
          <span
            className="absolute -translate-x-1/2 -translate-y-1/2 leading-none"
            style={{ left: `${pet.hat.x}em`, top: `${pet.hat.y}em`, width: "0.55em" }}
          >
            <span className="block text-[0.55em]">
              <Emoji className="drop-3d">{outfit.art}</Emoji>
            </span>
          </span>
        )}
      </span>
      {asleep && (
        <span className="animate-float absolute -right-[0.15em] -top-[0.15em] leading-none">
          <span className="block text-[0.35em]">
            <Emoji>💤</Emoji>
          </span>
        </span>
      )}
    </span>
  );
}
