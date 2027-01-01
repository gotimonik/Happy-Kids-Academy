import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { WorldBuilder } from "@/features/world/world-builder";

export const metadata: Metadata = {
  title: "My World",
  description: "Use the coins you earn by learning to build your own little world of trees, animals, and castles.",
  alternates: { canonical: "/world" },
};

export default function WorldPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "My World" }]} />
      <h1 className="font-display text-2xl font-bold">My World</h1>
      <WorldBuilder />
    </PageContainer>
  );
}
