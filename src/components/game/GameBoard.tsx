"use client";

import { Card as GameCard } from "@/types/game";
import { GameCardComponent } from "./GameCard";

interface GameBoardProps {
  cards: GameCard[];
  isSpymaster: boolean;
  canReveal: boolean;
  onCardReveal: (cardId: string) => void;
}

export function GameBoard({
  cards,
  isSpymaster,
  canReveal,
  onCardReveal,
}: GameBoardProps) {
  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="grid grid-cols-5 gap-2 md:gap-4 p-4">
        {cards.map((card) => (
          <GameCardComponent
            key={card.id}
            card={card}
            isSpymaster={isSpymaster}
            canReveal={canReveal}
            onReveal={onCardReveal}
          />
        ))}
      </div>
    </div>
  );
}
