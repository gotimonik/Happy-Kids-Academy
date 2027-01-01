import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { ChildrenPageClient } from "@/features/children/children-page-client";

export const metadata: Metadata = {
  title: "Who's Playing?",
  description: "Give each child their own stars, pet, stickers, and world on a shared phone.",
  alternates: { canonical: "/children" },
};

export default function ChildrenPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Who's Playing?" }]} />
      <h1 className="font-display text-2xl font-bold">Who&apos;s Playing?</h1>
      <ChildrenPageClient />
    </PageContainer>
  );
}
