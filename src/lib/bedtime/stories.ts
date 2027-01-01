export interface StoryPage {
  /** Up to three pictures: the middle one is the largest. */
  readonly art: readonly string[];
  readonly text: string;
}

export interface BedtimeStory {
  readonly id: string;
  readonly title: string;
  readonly art: string;
  readonly pages: readonly StoryPage[];
}

/**
 * Short, slow stories written for this app. Each one winds down: nothing
 * scary, nothing exciting near the end, and everyone is asleep on the last page.
 */
export const BEDTIME_STORIES: readonly BedtimeStory[] = [
  {
    id: "sleepy-moon",
    title: "The Sleepy Moon",
    art: "🌙",
    pages: [
      { art: ["⭐", "🌙", "⭐"], text: "High in the sky, the little moon gave a big yawn." },
      { art: ["☁️", "🌙", "☁️"], text: "I am so sleepy, said the moon. But who will light the night?" },
      { art: ["⭐", "🌟", "⭐"], text: "We will help, said the stars. And they twinkled, one by one." },
      { art: ["☁️", "🌙", "☁️"], text: "A soft cloud floated by, just like a blanket." },
      { art: ["🌟", "☁️", "🌟"], text: "The moon snuggled in and closed her eyes." },
      { art: ["⭐", "💤", "⭐"], text: "Good night, moon. Good night, stars. Good night, you." },
    ],
  },
  {
    id: "little-elephant",
    title: "Little Elephant's Blanket",
    art: "🐘",
    pages: [
      { art: ["🌳", "🐘", "🌳"], text: "Little Elephant was ready for bed, but his blanket was gone." },
      { art: ["🌿", "🐒", "🌿"], text: "Have you seen it, Monkey? No, said Monkey, but I will help you look." },
      { art: ["🌷", "🦚", "🌷"], text: "Peacock looked in the garden. No blanket there." },
      { art: ["🌿", "🐰", "🌿"], text: "Then they heard a tiny snore. Rabbit was asleep in the blanket!" },
      { art: ["🐘", "💛", "🐰"], text: "It is a big blanket, said Little Elephant. We can share." },
      { art: ["🐘", "💤", "🐰"], text: "So they all cuddled up, warm and cosy, and fell asleep." },
    ],
  },
  {
    id: "slow-snail",
    title: "The Slowest Walk Home",
    art: "🐌",
    pages: [
      { art: ["🌿", "🐌", "🌿"], text: "Snail was walking home, very, very slowly." },
      { art: ["🌷", "🐝", "🌷"], text: "Hurry up, buzzed Bee. But Snail only smiled." },
      { art: ["🌼", "🐌", "🌼"], text: "When I go slowly, I can smell every flower, said Snail." },
      { art: ["⭐", "🐌", "⭐"], text: "When I go slowly, I can count every star. One. Two. Three." },
      { art: ["🌙", "🌿", "⭐"], text: "The night grew quiet. The leaves were soft." },
      { art: ["🌙", "🐌", "💤"], text: "And Snail was already home, because home was on his back. Good night, Snail." },
    ],
  },
  {
    id: "whale-song",
    title: "The Whale's Quiet Song",
    art: "🐳",
    pages: [
      { art: ["🌊", "🐳", "🌊"], text: "Deep in the blue sea, there lived a gentle whale." },
      { art: ["🐠", "🐳", "🐟"], text: "Every night, the little fish asked her for a song." },
      { art: ["🎵", "🐳", "🎵"], text: "Hmmm, sang the whale. Slow and low, like the waves." },
      { art: ["🌊", "🐙", "🌊"], text: "Octopus stopped wiggling. All eight arms felt sleepy." },
      { art: ["🐠", "🐚", "🐟"], text: "The little fish floated close together, side by side." },
      { art: ["🌊", "💤", "🌊"], text: "Hmmm, sang the sea. Hush, hush, hush. And everyone slept." },
    ],
  },
  {
    id: "lost-star",
    title: "The Star in the Garden",
    art: "🌟",
    pages: [
      { art: ["🌷", "🌟", "🌷"], text: "One night, a tiny star landed in Mina's garden." },
      { art: ["👧", "🌟", "🏡"], text: "Hello, said Mina. Are you lost? The star gave a little blink." },
      { art: ["🌳", "🦉", "🌳"], text: "Owl knows the sky, said Mina. So they asked Owl." },
      { art: ["🦉", "🌟", "☁️"], text: "Owl carried the star up, up, up, on soft, quiet wings." },
      { art: ["⭐", "🌙", "🌟"], text: "The star went back to its place, right beside the moon." },
      { art: ["👧", "💤", "🌟"], text: "It twinkled at Mina's window all night, while she slept." },
    ],
  },
  {
    id: "bears-breath",
    title: "Bear's Big Breaths",
    art: "🐻",
    pages: [
      { art: ["🌳", "🐻", "🌳"], text: "Bear was in bed, but his legs still wanted to play." },
      { art: ["🌙", "🦉", "🌙"], text: "Try this, said Owl. Breathe in slowly, and make your tummy big." },
      { art: ["🌿", "🐻", "🌿"], text: "Bear breathed in. And then he breathed out, long and slow." },
      { art: ["⭐", "🐻", "⭐"], text: "Breathe in again. And out again. His legs grew heavy and still." },
      { art: ["☁️", "🐻", "☁️"], text: "One more big breath. In. And out. His eyes began to close." },
      { art: ["🌙", "💤", "🐻"], text: "Sleep well, Bear. You did it all by yourself." },
    ],
  },
  {
    id: "little-train",
    title: "The Good Night Train",
    art: "🚂",
    pages: [
      { art: ["🌳", "🚂", "🌳"], text: "The last little train of the day was going home." },
      { art: ["🐑", "🚂", "🐑"], text: "It rolled past the sheep. Good night, sheep." },
      { art: ["🌊", "🚂", "🌊"], text: "It rolled past the river. Good night, river." },
      { art: ["⛰️", "🚂", "🌙"], text: "It rolled around the hill, slower, and slower, and slower." },
      { art: ["🏡", "🚂", "🏡"], text: "At the station, all the lights were low." },
      { art: ["⭐", "💤", "⭐"], text: "The little train gave one tiny toot, and went to sleep." },
    ],
  },
];

export function getStory(id: string): BedtimeStory | undefined {
  return BEDTIME_STORIES.find((story) => story.id === id);
}

/** A different story each night, in order, so all of them come round. */
export function tonightsStory(dateKey: string): BedtimeStory {
  const day = Math.floor(Date.parse(`${dateKey}T00:00:00Z`) / 86_400_000);
  return BEDTIME_STORIES[day % BEDTIME_STORIES.length] as BedtimeStory;
}

/** From 7 in the evening until 5 in the morning. */
export function isStoryTime(): boolean {
  const hour = new Date().getHours();
  return hour >= 19 || hour < 5;
}

export const STORY_VOICE = { rate: 0.75, pitch: 0.95 } as const;

/**
 * How long to stay on a page before turning it. Estimated from the words
 * because phones don't reliably say when they've finished speaking; the
 * extra pause is there on purpose, to keep things slow.
 */
export function pageDuration(text: string): number {
  return 4000 + text.split(/\s+/).length * 560;
}
