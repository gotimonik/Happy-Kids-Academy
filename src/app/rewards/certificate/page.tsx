import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { CertificatePageClient } from "@/features/certificate/certificate-page-client";

export const metadata: Metadata = {
  title: "My Certificate",
  description: "A certificate with your child's name on it, to save or print.",
  alternates: { canonical: "/rewards/certificate" },
};

export default function CertificatePage() {
  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Rewards", href: "/rewards" }, { label: "My Certificate" }]} />
      <h1 className="font-display text-2xl font-bold">My Certificate</h1>
      <CertificatePageClient />
    </PageContainer>
  );
}
