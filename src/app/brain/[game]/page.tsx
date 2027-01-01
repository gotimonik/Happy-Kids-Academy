import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { BrainGameClient } from "@/features/brain/brain-game-client";
import { BRAIN_GAMES, getBrainGame } from "@/lib/brain/brain-games";

interface BrainGamePageProps {
  params: Promise<{ game: string }>;
}

export function generateStaticParams() {
  return BRAIN_GAMES.map(({ id }) => ({ game: id }));
}

export async function generateMetadata({ params }: BrainGamePageProps): Promise<Metadata> {
  const game = getBrainGame((await params).game);
  if (!game) return {};
  return {
    title: game.title,
    description: `${game.instruction} A ${game.skill.toLowerCase()} puzzle for kids.`,
    alternates: { canonical: `/brain/${game.id}` },
  };
}

export default async function BrainGamePage({ params }: BrainGamePageProps) {
  const game = getBrainGame((await params).game);
  if (!game) notFound();

  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Brain Gym", href: "/brain" }, { label: game.title }]} />
      <h1 className="font-display text-2xl font-bold">{game.title}</h1>
      <BrainGameClient id={game.id} />
    </PageContainer>
  );
}
