"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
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
  const roomId = params.roomId as string;
  const playerName = searchParams.get("player") || "Jogador";

  // Estado temporário para desenvolvimento
  const [gameStarted, setGameStarted] = useState(false);
  const [cards, setCards] = useState<GameCard[]>([]);
  const [currentTeam, setCurrentTeam] = useState<Team>("blue");
  const [currentClue, setCurrentClue] = useState<Clue | undefined>();
  const [guessesUsed, setGuessesUsed] = useState(0);
  const [clueWord, setClueWord] = useState("");
  const [clueNumber, setClueNumber] = useState(1);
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
      team: playerTeam,
      role: playerRole,
      ready: false, // Começa como não ready até escolher posição
      connected: true,
    },
  ]);

  // Atualizar o jogador quando mudar role/team
  const updatePlayerSettings = (
    newTeam: "blue" | "red",
    newRole: "spymaster" | "operative"
  ) => {
    setPlayerTeam(newTeam);
    setPlayerRole(newRole);
    setPlayers((prev) =>
      prev.map((player) =>
        player.id === "1"
          ? { ...player, team: newTeam, role: newRole, ready: true }
          : player
      )
    );
  };

  const handleAddBot = (
    team: "blue" | "red",
    role: "spymaster" | "operative"
  ) => {
    const botCount = players.filter((p) => p.name.includes("Bot")).length;
    const newBot: Player = {
      id: `bot-${Date.now()}`,
      name: `Bot ${botCount + 1}`,
      team,
      role,
      ready: true,
      connected: true,
    };
    setPlayers((prev) => [...prev, newBot]);
  };

  const handleRemoveBot = (playerId: string) => {
    setPlayers((prev) => prev.filter((player) => player.id !== playerId));
  };

  const handleMovePlayer = (playerId: string, newTeam: "blue" | "red") => {
    if (playerId === "1") {
      // Se for o jogador principal, manter o role atual
      updatePlayerSettings(newTeam, playerRole);
    } else {
      // Para bots, mover para o novo time mantendo o role
      setPlayers((prev) =>
        prev.map((player) =>
          player.id === playerId ? { ...player, team: newTeam } : player
        )
      );
    }
  };

  const canStartGame = () => {
    const bluePlayers = players.filter((p) => p.team === "blue");
    const redPlayers = players.filter((p) => p.team === "red");

    const blueSpymaster = bluePlayers.find((p) => p.role === "spymaster");
    const redSpymaster = redPlayers.find((p) => p.role === "spymaster");
    const blueOperatives = bluePlayers.filter((p) => p.role === "operative");
    const redOperatives = redPlayers.filter((p) => p.role === "operative");

    return (
      blueSpymaster &&
      redSpymaster &&
      blueOperatives.length > 0 &&
      redOperatives.length > 0
    );
  };

  useEffect(() => {
    if (gameStarted && cards.length === 0) {
      const newCards = generateGameCards();
      setCards(newCards);
      setGamePhase("giving-clue"); // Spymaster do time azul começa dando dica
    }
  }, [gameStarted, cards]);

  const handleStartGame = () => {
    setGameStarted(true);
  };

  const handleGiveClue = () => {
    const validation = validateClue(clueWord, clueNumber, cards);
    if (!validation.valid) {
      alert(validation.reason);
      return;
    }

    const clue = createClue(clueWord, clueNumber, currentTeam, "1");
    setCurrentClue(clue);
    setGuessesUsed(0);
    setGamePhase("guessing");
    setClueWord("");
    setClueNumber(1);
  };

  const handleCardReveal = useCallback(
    (cardId: string, isBot = false) => {
      // Se for bot, pular validações de jogador humano
      if (!isBot) {
        // Verificar se é a vez do jogador
        if (!canMakeGuess(playerRole, currentTeam, playerTeam)) {
          alert("Não é sua vez ou você não pode fazer palpites!");
          return;
        }

        if (gamePhase !== "guessing") {
          alert("Aguarde a dica do Spymaster!");
          return;
        }
      }

      const card = cards.find((c) => c.id === cardId);
      if (!card) return;

      // Revelar carta
      const updatedCards = revealCard(cards, cardId);
      setCards(updatedCards);

      // Processar resultado
      const result = processGuessResult(card, currentTeam);
      setGuessesUsed((prev) => prev + 1);

      if (result.gameOver) {
        setGamePhase("finished");
        setWinner(result.winner);
        if (!isBot) alert(result.reason);
      } else if (
        result.endTurn ||
        (currentClue && guessesUsed + 1 >= currentClue.number + 1)
      ) {
        // Passar vez
        setCurrentTeam(switchTurn(currentTeam));
        setCurrentClue(undefined);
        setGuessesUsed(0);
        setGamePhase("giving-clue");
      }

      // Verificar vitória por completar cartas
      const gameComplete = checkGameComplete(updatedCards);
      if (gameComplete.gameOver) {
        setGamePhase("finished");
        setWinner(gameComplete.winner);
      }
    },
    [
      cards,
      currentTeam,
      playerRole,
      playerTeam,
      gamePhase,
      currentClue,
      guessesUsed,
    ]
  );

  // Bot AI - Ações automáticas
  useEffect(() => {
    if (!gameStarted || gamePhase === "finished") return;

    const handleBotGiveClue = () => {
      // Bot escolhe palavras relacionadas às suas cartas
      const teamCards = cards.filter(
        (card) => card.type === currentTeam && !card.revealed
      );
      if (teamCards.length === 0) return;

      // Dicas simples do bot
      const botClues = [
        { word: "ANIMAL", number: 2 },
        { word: "CORES", number: 1 },
        { word: "CASA", number: 3 },
        { word: "NATUREZA", number: 2 },
        { word: "AÇÃO", number: 1 },
        { word: "OBJETO", number: 2 },
      ];

      const randomClue = botClues[Math.floor(Math.random() * botClues.length)];
      const adjustedNumber = Math.min(randomClue.number, teamCards.length);

      const clue = createClue(
        randomClue.word,
        adjustedNumber,
        currentTeam,
        "bot"
      );
      setCurrentClue(clue);
      setGuessesUsed(0);
      setGamePhase("guessing");
    };

    const handleBotGuess = () => {
      if (!currentClue || guessesUsed >= currentClue.number + 1) return;

      // Bot escolhe uma carta não revelada aleatoriamente
      const availableCards = cards.filter((card) => !card.revealed);
      if (availableCards.length === 0) return;

      // Bot tem uma pequena preferência por cartas do seu time (60% de chance)
      const teamCards = availableCards.filter(
        (card) => card.type === currentTeam
      );
      const shouldChooseTeamCard = Math.random() < 0.6 && teamCards.length > 0;

      const targetCards = shouldChooseTeamCard ? teamCards : availableCards;
      const randomCard =
        targetCards[Math.floor(Math.random() * targetCards.length)];

      handleCardReveal(randomCard.id, true);
    };

    const timer = setTimeout(() => {
      console.log("Bot timer triggered:", {
        gamePhase,
        currentTeam,
        players: players.map((p) => ({
          name: p.name,
          team: p.team,
          role: p.role,
        })),
      });

      if (gamePhase === "giving-clue") {
        // Verificar se o spymaster do time atual é bot
        const currentSpymaster = players.find(
          (p) => p.team === currentTeam && p.role === "spymaster"
        );
        console.log("Current spymaster:", currentSpymaster);
        if (currentSpymaster?.name.includes("Bot")) {
          console.log("Bot spymaster giving clue...");
          handleBotGiveClue();
        }
      } else if (gamePhase === "guessing") {
        // Verificar se tem operatives bots no time atual
        const currentOperatives = players.filter(
          (p) => p.team === currentTeam && p.role === "operative"
        );
        const hasHumanOperative = currentOperatives.some(
          (p) => !p.name.includes("Bot")
        );
        console.log(
          "Current operatives:",
          currentOperatives,
          "Has human operative:",
          hasHumanOperative
        );

        // Se tem humano operative no time, não faz palpite automático
        // Se só tem bot operatives, faz palpite automático
        if (
          !hasHumanOperative &&
          currentOperatives.some((p) => p.name.includes("Bot"))
        ) {
          console.log("Bot operative making guess...");
          handleBotGuess();
        }
      }
    }, 2000); // 2 segundos de delay para parecer natural

    return () => clearTimeout(timer);
  }, [
    gamePhase,
    currentTeam,
    gameStarted,
    players,
    cards,
    currentClue,
    guessesUsed,
    handleCardReveal,
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Header mais clean */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent mb-2">
            Codenames
          </h1>
          <div className="flex items-center justify-center gap-4 text-sm text-slate-600">
            <span className="px-3 py-1 bg-white rounded-full shadow-sm border">
              Sala: {roomId}
            </span>
            <span className="px-3 py-1 bg-white rounded-full shadow-sm border">
              {playerName}
            </span>
          </div>
        </div>

        {!gameStarted ? (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Seção de escolha de posição */}
              <Card>
                <CardHeader>
                  <CardTitle>� Escolha sua Posição</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      {/* Time Azul */}
                      <div className="space-y-2">
                        <h3 className="text-blue-300 font-medium">Time Azul</h3>
                        <div className="space-y-1">
                          <Button
                            variant={
                              playerTeam === "blue" &&
                              playerRole === "spymaster"
                                ? "primary"
                                : "secondary"
                            }
                            onClick={() =>
                              updatePlayerSettings("blue", "spymaster")
                            }
                            className="w-full justify-start"
                            size="sm"
                          >
                            👁️ Spymaster Azul
                            {playerTeam === "blue" &&
                              playerRole === "spymaster" && (
                                <span className="ml-2 text-xs">✓</span>
                              )}
                          </Button>
                          <Button
                            variant={
                              playerTeam === "blue" &&
                              playerRole === "operative"
                                ? "primary"
                                : "secondary"
                            }
                            onClick={() =>
                              updatePlayerSettings("blue", "operative")
                            }
                            className="w-full justify-start"
                            size="sm"
                          >
                            🕵️ Operative Azul
                            {playerTeam === "blue" &&
                              playerRole === "operative" && (
                                <span className="ml-2 text-xs">✓</span>
                              )}
                          </Button>
                        </div>
                      </div>

                      {/* Time Vermelho */}
                      <div className="space-y-2">
                        <h3 className="text-red-300 font-medium">
                          Time Vermelho
                        </h3>
                        <div className="space-y-1">
                          <Button
                            variant={
                              playerTeam === "red" && playerRole === "spymaster"
                                ? "primary"
                                : "secondary"
                            }
                            onClick={() =>
                              updatePlayerSettings("red", "spymaster")
                            }
                            className="w-full justify-start"
                            size="sm"
                          >
                            👁️ Spymaster Vermelho
                            {playerTeam === "red" &&
                              playerRole === "spymaster" && (
                                <span className="ml-2 text-xs">✓</span>
                              )}
                          </Button>
                          <Button
                            variant={
                              playerTeam === "red" && playerRole === "operative"
                                ? "primary"
                                : "secondary"
                            }
                            onClick={() =>
                              updatePlayerSettings("red", "operative")
                            }
                            className="w-full justify-start"
                            size="sm"
                          >
                            🕵️ Operative Vermelho
                            {playerTeam === "red" &&
                              playerRole === "operative" && (
                                <span className="ml-2 text-xs">✓</span>
                              )}
                          </Button>
                        </div>
                      </div>
                    </div>

                    <div className="text-center text-sm text-gray-400">
                      <p>Escolha em que time e função você quer jogar</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>🎮 Controle do Jogo</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-gray-300 mb-6">
                      Configure os times e funções antes de começar o jogo.
                    </p>
                    <div className="space-y-3">
                      <div className="text-sm text-gray-400">
                        <p>
                          • Cada time precisa de 1 Spymaster e pelo menos 1
                          Operative
                        </p>
                        <p>
                          • Use os botões &quot;Adicionar Bot&quot; se
                          necessário
                        </p>
                        <p>• Mova os bots para as funções desejadas</p>
                      </div>
                      <Button
                        onClick={handleStartGame}
                        size="lg"
                        disabled={!canStartGame()}
                        className={
                          !canStartGame() ? "opacity-50 cursor-not-allowed" : ""
                        }
                      >
                        {canStartGame()
                          ? "Iniciar Jogo"
                          : "Configure os times primeiro"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <PlayerList
                players={players}
                currentPlayerId="1"
                onAddBot={handleAddBot}
                onRemoveBot={handleRemoveBot}
                onMovePlayer={handleMovePlayer}
                canManagePlayers={true}
              />
            </div>
          </div>
        ) : (
          <div className="grid lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3">
              <GameBoard
                cards={getFilteredCards(cards, playerRole)}
                isSpymaster={playerRole === "spymaster"}
                canReveal={
                  canMakeGuess(playerRole, currentTeam, playerTeam) &&
                  gamePhase === "guessing"
                }
                onCardReveal={handleCardReveal}
              />
            </div>

            <div className="space-y-4">
              <PlayerList
                players={players}
                currentPlayerId="1"
                canManagePlayers={false}
              />

              {/* Painel de controle do Spymaster */}
              {playerRole === "spymaster" &&
                gamePhase === "giving-clue" &&
                currentTeam === playerTeam && (
                  <Card>
                    <CardHeader>
                      <CardTitle>👁️ Dar Dica</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <Input
                          label="Palavra da Dica"
                          placeholder="Digite uma palavra..."
                          value={clueWord}
                          onChange={(e) => setClueWord(e.target.value)}
                        />
                        <Input
                          label="Número"
                          type="number"
                          min="0"
                          max="9"
                          value={clueNumber}
                          onChange={(e) =>
                            setClueNumber(Number(e.target.value))
                          }
                        />
                        <Button
                          onClick={handleGiveClue}
                          disabled={!clueWord.trim() || clueNumber < 0}
                          className="w-full"
                        >
                          Enviar Dica
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

              {/* Informações da dica atual */}
              {currentClue && gamePhase === "guessing" && (
                <Card>
                  <CardHeader>
                    <CardTitle>💡 Dica Atual</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-white">
                          {currentClue.word} {currentClue.number}
                        </div>
                        <div
                          className={`text-sm ${
                            currentClue.team === "blue"
                              ? "text-blue-400"
                              : "text-red-400"
                          }`}
                        >
                          Time{" "}
                          {currentClue.team === "blue" ? "Azul" : "Vermelho"}
                        </div>
                      </div>
                      <div className="text-center text-sm text-gray-400">
                        Palpites: {guessesUsed}/{currentClue.number + 1}
                      </div>
                      {currentTeam === playerTeam &&
                        playerRole === "operative" && (
                          <div className="text-center text-sm text-green-400">
                            É sua vez de fazer palpites!
                          </div>
                        )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Status do turno */}
              <Card>
                <CardHeader>
                  <CardTitle>⏰ Turno Atual</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div
                      className={`text-lg font-medium ${
                        currentTeam === "blue"
                          ? "text-blue-400"
                          : "text-red-400"
                      }`}
                    >
                      Time {currentTeam === "blue" ? "Azul" : "Vermelho"}
                    </div>
                    <div className="text-sm text-gray-400">
                      {gamePhase === "giving-clue"
                        ? "Dando dica..."
                        : gamePhase === "guessing"
                        ? "Fazendo palpites..."
                        : gamePhase === "finished"
                        ? "Jogo finalizado!"
                        : "Aguardando..."}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>📊 Placar</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {(() => {
                      const remaining = calculateRemainingCards(cards);
                      return (
                        <>
                          <div className="flex justify-between">
                            <span className="text-blue-400">Azul:</span>
                            <span className="text-white">
                              {remaining.blueLeft} cartas restantes
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-red-400">Vermelho:</span>
                            <span className="text-white">
                              {remaining.redLeft} cartas restantes
                            </span>
                          </div>
                          {winner && (
                            <div className="text-center mt-3 p-2 rounded bg-green-600">
                              <span className="text-white font-bold">
                                🎉 Time{" "}
                                {winner === "blue" ? "Azul" : "Vermelho"}{" "}
                                Venceu!
                              </span>
                            </div>
                          )}
                        </>
                      );
                    })()}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
