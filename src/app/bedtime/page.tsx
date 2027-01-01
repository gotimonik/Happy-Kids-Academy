import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { StoryList } from "@/features/bedtime/story-list";

export const metadata: Metadata = {
  title: "Bedtime Stories",
  description: "Short, calm bedtime stories for young children, read aloud slowly with soft night colors.",
  alternates: { canonical: "/bedtime" },
};

export default function BedtimePage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Bedtime Stories" }]} />
      <h1 className="font-display text-2xl font-bold">Bedtime Stories</h1>
      <StoryList />
    </PageContainer>
  );
}
