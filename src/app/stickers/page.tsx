import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { StickerBook } from "@/features/stickers/sticker-book";

export const metadata: Metadata = {
  title: "Sticker Book",
  description: "Collect a new sticker every day: space, sea creatures, animals, vehicles, treats and more.",
  alternates: { canonical: "/stickers" },
};

export default function StickersPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Sticker Book" }]} />
      <h1 className="font-display text-2xl font-bold">Sticker Book</h1>
      <StickerBook />
    </PageContainer>
  );
}
