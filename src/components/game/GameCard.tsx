"use client";

import { Card as GameCard } from "@/types/game";
import { cn } from "@/lib/utils";

interface GameCardProps {
  card: GameCard;
  isSpymaster: boolean;
  canReveal: boolean;
  onReveal: (cardId: string) => void;
}

export function GameCardComponent({
  card,
  isSpymaster,
  canReveal,
  onReveal,
}: GameCardProps) {
  const getCardStyles = () => {
    // Se a carta foi revelada, mostrar a cor real
    if (card.revealed) {
      switch (card.type) {
        case "blue":
          return "bg-blue-600 border-blue-500 text-white";
        case "red":
          return "bg-red-600 border-red-500 text-white";
        case "neutral":
          return "bg-gray-500 border-gray-400 text-white";
        case "assassin":
          return "bg-black border-gray-800 text-white";
        default:
          return "bg-gray-700 border-gray-600 text-white";
      }
    }

    // Se é spymaster, mostrar as cores (mas com opacidade)
    if (isSpymaster) {
      switch (card.type) {
        case "blue":
          return "bg-blue-600/30 border-blue-500/50 text-blue-200";
        case "red":
          return "bg-red-600/30 border-red-500/50 text-red-200";
        case "neutral":
          return "bg-gray-500/30 border-gray-400/50 text-gray-200";
        case "assassin":
          return "bg-black/50 border-gray-800/50 text-gray-200";
        default:
          return "bg-gray-700 border-gray-600 text-white hover:bg-gray-600";
      }
    }

    // Para operatives, todas as cartas não reveladas são iguais
    return "bg-gray-700 border-gray-600 text-white hover:bg-gray-600";
  };

  const handleClick = () => {
    if (canReveal && !card.revealed) {
      onReveal(card.id);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={!canReveal || card.revealed}
      className={cn(
        "relative w-full aspect-square rounded-lg border-2 transition-all duration-200",
        "flex items-center justify-center text-sm font-semibold",
        "disabled:cursor-not-allowed",
        !card.revealed && canReveal && "hover:scale-105 hover:shadow-lg",
        card.revealed && "cursor-default",
        getCardStyles()
      )}
    >
      <span className="text-center px-2 break-words leading-tight">
        {card.word}
      </span>

      {/* Indicador de spymaster */}
      {isSpymaster && !card.revealed && (
        <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-yellow-400" />
      )}

      {/* Overlay de carta revelada */}
      {card.revealed && (
        <div className="absolute inset-0 bg-black/20 rounded-lg" />
      )}
    </button>
  );
}
