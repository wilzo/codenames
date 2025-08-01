"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PlayerList } from "@/components/game/PlayerList";
import { GameBoard } from "@/components/game/GameBoard";
import {
  generateGameCards,
  getFilteredCards,
  canMakeGuess,
  validateClue,
  createClue,
  processGuessResult,
  revealCard,
  switchTurn,
  checkGameComplete,
  calculateRemainingCards,
} from "@/lib/game-logic";
import { Player, Card as GameCard, Clue, Team } from "@/types/game";

export default function GamePage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const roomId = Array.isArray(params.roomId)
    ? params.roomId[0]
    : params.roomId;
  const playerName = searchParams.get("playerName") || "Jogador 1";

  // Estados do jogo
  const [cards, setCards] = useState<GameCard[]>([]);
  const [currentTeam, setCurrentTeam] = useState<Team>("blue");
  const [currentClue, setCurrentClue] = useState<Clue | undefined>();
  const [guessesRemaining, setGuessesRemaining] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [gamePhase, setGamePhase] = useState<
    "waiting" | "giving-clue" | "guessing" | "finished"
  >("waiting");
  const [winner, setWinner] = useState<Team | undefined>();

  const [playerRole, setPlayerRole] = useState<"spymaster" | "operative">(
    "operative"
  );
  const [playerTeam, setPlayerTeam] = useState<"blue" | "red">("blue");
  const [players, setPlayers] = useState<Player[]>([
    {
      id: "1",
      name: playerName,
      team: "blue",
      role: "operative",
      ready: true,
      connected: true,
      isBot: false,
    },
  ]);

  // Estados de interface
  const [clueWord, setClueWord] = useState("");
  const [clueNumber, setClueNumber] = useState("");

  // Função para iniciar o jogo
  const startGame = useCallback(() => {
    console.log("🎮 Iniciando jogo...");
    const newCards = generateGameCards();
    setCards(newCards);
    setGameStarted(true);
    setGamePhase("giving-clue");
    console.log("✅ Jogo iniciado!", { cardsGenerated: newCards.length });
  }, []);

  // Função para dar uma dica
  const giveClue = useCallback(() => {
    console.log("🎯 Dando dica...", { word: clueWord, number: clueNumber });

    const validation = validateClue(clueWord, parseInt(clueNumber), cards);
    if (!validation.valid) {
      alert(validation.reason);
      return;
    }

    const clue = createClue(clueWord, parseInt(clueNumber), currentTeam, "1");
    setCurrentClue(clue);
    setGuessesRemaining(parseInt(clueNumber) + 1);
    setGamePhase("guessing");
    setClueWord("");
    setClueNumber("");

    console.log("✅ Dica dada:", clue);
  }, [clueWord, clueNumber, cards, currentTeam]);

  // Função para revelar uma carta
  const handleCardReveal = useCallback(
    (cardId: string, isBot = false) => {
      console.log(`🃏 Revelando carta ${cardId}${isBot ? " (bot)" : ""}...`);

      if (!gameStarted || gamePhase !== "guessing") {
        console.log("❌ Não é possível revelar carta agora");
        return;
      }

      if (!canMakeGuess(playerRole, currentTeam, playerTeam) && !isBot) {
        console.log("❌ Não é possível fazer mais palpites");
        return;
      }

      setCards((prevCards) => {
        const cardToReveal = prevCards.find((c) => c.id === cardId);
        if (!cardToReveal || cardToReveal.revealed) {
          return prevCards;
        }

        const newCards = revealCard(prevCards, cardId);
        const revealedCard = newCards.find((c) => c.id === cardId);

        console.log("🎲 Resultado da revelação:", revealedCard);

        if (revealedCard) {
          const guessResult = processGuessResult(revealedCard, currentTeam);
          console.log("📊 Resultado do palpite:", guessResult);

          if (guessResult.endTurn || guessesRemaining <= 1) {
            console.log("🔄 Mudando turno...");
            const nextTeam = switchTurn(currentTeam);
            setCurrentTeam(nextTeam);
            setGamePhase("giving-clue");
            setCurrentClue(undefined);
            setGuessesRemaining(0);
          } else {
            setGuessesRemaining((prev) => prev - 1);
          }

          // Verificar se o jogo terminou
          const gameComplete = checkGameComplete(newCards);
          if (gameComplete.gameOver) {
            console.log("🏆 Jogo terminado!", gameComplete);
            setWinner(gameComplete.winner);
            setGamePhase("finished");
          }
        }

        return newCards;
      });
    },
    [
      gameStarted,
      gamePhase,
      currentTeam,
      guessesRemaining,
      playerRole,
      playerTeam,
    ]
  );

  // Função para pular turno
  const skipTurn = useCallback(() => {
    console.log("⏭️ Pulando turno...");
    const nextTeam = switchTurn(currentTeam);
    setCurrentTeam(nextTeam);
    setGamePhase("giving-clue");
    setCurrentClue(undefined);
    setGuessesRemaining(0);
  }, [currentTeam]);

  // Função para reiniciar o jogo
  const resetGame = useCallback(() => {
    console.log("🔄 Reiniciando jogo...");
    setCards([]);
    setCurrentTeam("blue");
    setCurrentClue(undefined);
    setGuessesRemaining(0);
    setGameStarted(false);
    setGamePhase("waiting");
    setWinner(undefined);
    setClueWord("");
    setClueNumber("");
    console.log("✅ Jogo reiniciado!");
  }, []);

  // IA dos Bots
  useEffect(() => {
    if (!gameStarted || gamePhase === "finished") return;

    const currentPlayer = players.find(
      (p) =>
        p.team === currentTeam &&
        p.role === (gamePhase === "giving-clue" ? "spymaster" : "operative")
    );

    if (!currentPlayer?.isBot) return;

    const timer = setTimeout(() => {
      console.log(`🤖 Bot ${currentPlayer.name} fazendo ação...`);

      if (gamePhase === "giving-clue") {
        // Bot Spymaster dá uma dica
        const teamCards = cards.filter(
          (card) => card.type === currentTeam && !card.revealed
        );

        if (teamCards.length > 0) {
          const randomNumber = Math.min(
            teamCards.length,
            Math.floor(Math.random() * 3) + 1
          );
          setCurrentClue(
            createClue("DICA", randomNumber, currentTeam, currentPlayer.id)
          );
          setGuessesRemaining(randomNumber + 1);
          setGamePhase("guessing");
          console.log(`🤖 Bot deu dica: DICA ${randomNumber}`);
        }
      } else if (gamePhase === "guessing") {
        // Bot Operative faz um palpite
        const availableCards = cards.filter((card) => !card.revealed);

        if (availableCards.length > 0) {
          // Preferir cartas do próprio time (60% de chance)
          const teamCards = availableCards.filter(
            (card) => card.type === currentTeam
          );
          const shouldPickTeamCard =
            teamCards.length > 0 && Math.random() < 0.6;

          const targetCards = shouldPickTeamCard ? teamCards : availableCards;
          const randomCard =
            targetCards[Math.floor(Math.random() * targetCards.length)];

          console.log(`🤖 Bot escolheu carta ${randomCard.id}`);
          handleCardReveal(randomCard.id, true);
        }
      }
    }, 2000);

    return () => clearTimeout(timer);
  }, [gameStarted, gamePhase, currentTeam, players, cards, handleCardReveal]);

  // Funções para gerenciar jogadores
  const addBot = useCallback(
    (team: "blue" | "red", role: "spymaster" | "operative") => {
      const botCount = players.filter((p) => p.isBot).length;
      const newBot: Player = {
        id: `bot-${Date.now()}`,
        name: `Bot ${botCount + 1}`,
        team,
        role,
        ready: true,
        connected: true,
        isBot: true,
      };
      setPlayers((prev) => [...prev, newBot]);
    },
    [players]
  );

  const removePlayer = useCallback((playerId: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== playerId));
  }, []);

  const movePlayer = useCallback(
    (playerId: string, newTeam: "blue" | "red") => {
      setPlayers((prev) =>
        prev.map((p) => (p.id === playerId ? { ...p, team: newTeam } : p))
      );
    },
    []
  );

  const switchPlayerRole = useCallback((playerId: string) => {
    setPlayers((prev) =>
      prev.map((p) =>
        p.id === playerId
          ? { ...p, role: p.role === "spymaster" ? "operative" : "spymaster" }
          : p
      )
    );

    // Se for o jogador atual, atualizar também o estado local
    if (playerId === "1") {
      setPlayerRole((prev) =>
        prev === "spymaster" ? "operative" : "spymaster"
      );
    }
  }, []);

  // Calcular informações dos times
  const gameStats = calculateRemainingCards(cards);
  const blueRemaining = gameStats.blueLeft;
  const redRemaining = gameStats.redLeft;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header Moderno */}
      <div className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                🕵️ CODENAMES
              </div>
              <div className="hidden sm:block text-sm text-slate-600">
                Sala: <span className="font-mono font-medium">{roomId}</span>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              {gameStarted && (
                <div className="flex items-center space-x-3 text-sm">
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                    <span className="font-medium">{blueRemaining}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="font-medium">{redRemaining}</span>
                  </div>
                </div>
              )}

              <div className="text-sm">
                <span className="text-slate-500">Você:</span>{" "}
                <span className="font-medium capitalize text-slate-700">
                  {playerName}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Seção de escolha de posição */}
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-2xl font-bold text-slate-800 text-center mb-6">
              🎯 Escolha sua Posição
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                {
                  team: "blue",
                  role: "spymaster",
                  label: "🔵 Spymaster Azul",
                  color: "bg-blue-500",
                },
                {
                  team: "blue",
                  role: "operative",
                  label: "🔵 Operativo Azul",
                  color: "bg-blue-400",
                },
                {
                  team: "red",
                  role: "spymaster",
                  label: "🔴 Spymaster Vermelho",
                  color: "bg-red-500",
                },
                {
                  team: "red",
                  role: "operative",
                  label: "🔴 Operativo Vermelho",
                  color: "bg-red-400",
                },
              ].map(({ team, role, label, color }) => (
                <Button
                  key={`${team}-${role}`}
                  variant={
                    playerTeam === team && playerRole === role
                      ? "primary"
                      : "secondary"
                  }
                  className={`h-auto p-4 flex flex-col items-center space-y-2 transition-all ${
                    playerTeam === team && playerRole === role
                      ? `${color} text-white shadow-lg transform scale-105`
                      : "hover:shadow-md"
                  }`}
                  onClick={() => {
                    setPlayerTeam(team as "blue" | "red");
                    setPlayerRole(role as "spymaster" | "operative");
                    setPlayers((prev) =>
                      prev.map((p) =>
                        p.id === "1"
                          ? {
                              ...p,
                              team: team as "blue" | "red",
                              role: role as "spymaster" | "operative",
                            }
                          : p
                      )
                    );
                  }}
                >
                  <span className="text-sm font-medium text-center">
                    {label}
                  </span>
                </Button>
              ))}
            </div>
          </div>

          {/* Layout Principal - Times lado a lado */}
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Time Azul */}
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                  <h3 className="text-xl font-bold text-blue-800">Time Azul</h3>
                  {gameStarted && (
                    <div className="bg-blue-500 text-white px-2 py-1 rounded-full text-sm font-medium">
                      {blueRemaining} restantes
                    </div>
                  )}
                </div>
              </div>

              <PlayerList
                players={players.filter((p) => p.team === "blue")}
                onAddBot={addBot}
                onRemoveBot={removePlayer}
                onMovePlayer={movePlayer}
                onSwitchRole={switchPlayerRole}
                teamFilter="blue"
              />
            </div>

            {/* Área Central - Tabuleiro e Controles */}
            <div className="lg:col-span-1 space-y-6">
              {/* Status do Jogo */}
              {gameStarted && (
                <div className="bg-white rounded-2xl shadow-lg p-6">
                  <div className="text-center space-y-4">
                    <div
                      className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-white font-medium ${
                        currentTeam === "blue" ? "bg-blue-500" : "bg-red-500"
                      }`}
                    >
                      <div
                        className={`w-3 h-3 rounded-full ${
                          currentTeam === "blue" ? "bg-blue-300" : "bg-red-300"
                        }`}
                      ></div>
                      <span>
                        Turno do Time{" "}
                        {currentTeam === "blue" ? "Azul" : "Vermelho"}
                      </span>
                    </div>

                    <div className="text-lg font-semibold text-slate-700">
                      {gamePhase === "giving-clue" && "Spymaster dando dica..."}
                      {gamePhase === "guessing" && currentClue && (
                        <div className="space-y-2">
                          <div>
                            Dica:{" "}
                            <span className="font-bold text-indigo-600">
                              {currentClue.word}
                            </span>
                          </div>
                          <div className="text-sm">
                            Palpites restantes:{" "}
                            <span className="font-bold">
                              {guessesRemaining}
                            </span>
                          </div>
                        </div>
                      )}
                      {gamePhase === "finished" && winner && (
                        <div
                          className={`text-2xl font-bold ${
                            winner === "blue" ? "text-blue-600" : "text-red-600"
                          }`}
                        >
                          🎉 Time {winner === "blue" ? "Azul" : "Vermelho"}{" "}
                          venceu!
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Controles do Jogo */}
              <div className="bg-white rounded-2xl shadow-lg p-6">
                {!gameStarted ? (
                  <div className="text-center">
                    <Button
                      onClick={startGame}
                      className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold py-3 px-6 rounded-xl shadow-lg transform transition-all hover:scale-105"
                    >
                      🚀 Iniciar Jogo
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Dar Dica (apenas para Spymaster) */}
                    {gamePhase === "giving-clue" &&
                      playerRole === "spymaster" &&
                      playerTeam === currentTeam && (
                        <div className="space-y-3">
                          <h4 className="font-semibold text-slate-700">
                            💡 Dar Dica
                          </h4>
                          <div className="grid grid-cols-2 gap-3">
                            <Input
                              type="text"
                              placeholder="Palavra"
                              value={clueWord}
                              onChange={(e) => setClueWord(e.target.value)}
                              className="rounded-xl"
                            />
                            <Input
                              type="number"
                              placeholder="Número"
                              value={clueNumber}
                              onChange={(e) => setClueNumber(e.target.value)}
                              min="1"
                              max="9"
                              className="rounded-xl"
                            />
                          </div>
                          <Button
                            onClick={giveClue}
                            disabled={!clueWord || !clueNumber}
                            className="w-full bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl"
                          >
                            ✨ Dar Dica
                          </Button>
                        </div>
                      )}

                    {/* Controles durante palpites */}
                    {gamePhase === "guessing" && (
                      <div className="text-center">
                        <Button
                          onClick={skipTurn}
                          variant="secondary"
                          className="rounded-xl border-slate-300 hover:bg-slate-50"
                        >
                          ⏭️ Pular Turno
                        </Button>
                      </div>
                    )}

                    {/* Botão de reiniciar */}
                    <div className="pt-4 border-t border-slate-200">
                      <Button
                        onClick={resetGame}
                        variant="secondary"
                        className="w-full rounded-xl border-slate-300 hover:bg-slate-50"
                      >
                        🔄 Reiniciar Jogo
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Time Vermelho */}
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl shadow-lg p-6">
              <div className="flex items-center justify-center mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  <h3 className="text-xl font-bold text-red-800">
                    Time Vermelho
                  </h3>
                  {gameStarted && (
                    <div className="bg-red-500 text-white px-2 py-1 rounded-full text-sm font-medium">
                      {redRemaining} restantes
                    </div>
                  )}
                </div>
              </div>

              <PlayerList
                players={players.filter((p) => p.team === "red")}
                onAddBot={addBot}
                onRemoveBot={removePlayer}
                onMovePlayer={movePlayer}
                onSwitchRole={switchPlayerRole}
                teamFilter="red"
              />
            </div>
          </div>

          {/* Tabuleiro do Jogo */}
          {gameStarted && (
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <GameBoard
                cards={getFilteredCards(cards, playerRole)}
                isSpymaster={playerRole === "spymaster"}
                canReveal={
                  gamePhase === "guessing" &&
                  playerRole === "operative" &&
                  playerTeam === currentTeam
                }
                onCardReveal={handleCardReveal}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
