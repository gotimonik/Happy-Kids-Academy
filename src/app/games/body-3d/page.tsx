import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { BodyExplorer } from "@/features/body/body-explorer";

export const metadata: Metadata = {
  title: "My 3D Body",
  description: "Spin a 3D body, look at the muscles, bones and organs, and touch any part to hear its name.",
  alternates: { canonical: "/games/body-3d" },
};

export default function BodyPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Games", href: "/games" }, { label: "My 3D Body" }]} />
      <h1 className="text-center font-display text-2xl font-bold">My 3D Body</h1>
      <BodyExplorer />
    </PageContainer>
  );
}
