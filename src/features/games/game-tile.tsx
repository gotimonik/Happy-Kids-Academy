import { KidTile } from "@/components/shared/kid-tile";
import type { GameDefinition } from "@/types/game";

export function GameTile({ game }: { game: GameDefinition }) {
  return <KidTile href={game.href} title={game.title} art={game.icon} color={game.color} />;
}
