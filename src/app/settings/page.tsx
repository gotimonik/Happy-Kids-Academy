import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { SettingsPanel } from "@/features/settings/settings-panel";

export const metadata: Metadata = {
  title: "Settings",
  description: "Language, voice, and music settings.",
  alternates: { canonical: "/settings" },
};

export default function SettingsPage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Grown-ups", href: "/parents" }, { label: "Settings" }]} />
      <h1>Settings</h1>
      <SettingsPanel />
    </PageContainer>
  );
}
