import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { BrainHub } from "@/features/brain/brain-hub";

export const metadata: Metadata = {
  title: "Brain Gym",
  description: "Picture puzzles for young children that practice memory, attention, logic, and planning, with a new workout every day.",
  alternates: { canonical: "/brain" },
};

export default function BrainPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brain Gym" }]} />
      <h1 className="font-display text-2xl font-bold">Brain Gym</h1>
      <BrainHub />
    </PageContainer>
  );
}
