import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { PetPageClient } from "@/features/pet/pet-page-client";

export const metadata: Metadata = {
  title: "My Pet",
  description: "Choose a pet, name it, feed it and dress it up with the coins you earn by learning.",
  alternates: { canonical: "/pet" },
};

export default function PetPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "My Pet" }]} />
      <h1 className="font-display text-2xl font-bold">My Pet</h1>
      <PetPageClient />
    </PageContainer>
  );
}
