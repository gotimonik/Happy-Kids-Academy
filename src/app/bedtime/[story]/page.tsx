import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { PageContainer } from "@/components/shared/page-container";
import { StoryReader } from "@/features/bedtime/story-reader";
import { BEDTIME_STORIES, getStory } from "@/lib/bedtime/stories";

interface StoryPageProps {
  params: Promise<{ story: string }>;
}

export function generateStaticParams() {
  return BEDTIME_STORIES.map(({ id }) => ({ story: id }));
}

export async function generateMetadata({ params }: StoryPageProps): Promise<Metadata> {
  const story = getStory((await params).story);
  if (!story) return {};
  return {
    title: story.title,
    description: `${story.pages[0]?.text} A short bedtime story, read aloud.`,
    alternates: { canonical: `/bedtime/${story.id}` },
  };
}

export default async function StoryPage({ params }: StoryPageProps) {
  const story = getStory((await params).story);
  if (!story) notFound();

  return (
    <PageContainer>
      <Breadcrumbs
        items={[{ label: "Home", href: "/" }, { label: "Bedtime Stories", href: "/bedtime" }, { label: story.title }]}
      />
      <h1 className="font-display text-2xl font-bold">{story.title}</h1>
      <StoryReader id={story.id} />
    </PageContainer>
  );
}
