import { Card, CardType, GameState, Clue, Team, Role } from "@/types/game";
import { shuffleArray, getRandomItems } from "./utils";

// Lista de palavras para o Codenames (versão inicial)
export const CODENAMES_WORDS = [
  "GATO",
  "CACHORRO",
  "CASA",
  "CARRO",
  "LIVRO",
  "MESA",
  "CADEIRA",
  "JANELA",
  "PORTA",
  "TELEFONE",
  "COMPUTADOR",
  "ESCOLA",
  "HOSPITAL",
  "BANCO",
  "LOJA",
  "PARQUE",
  "PRAIA",
  "MONTANHA",
  "RIO",
  "FLORESTA",
  "SOL",
  "LUA",
  "ESTRELA",
  "NUVEM",
  "CHUVA",
  "VENTO",
  "FOGO",
  "ÁGUA",
  "TERRA",
  "AR",
  "VERMELHO",
  "AZUL",
  "VERDE",
  "AMARELO",
  "PRETO",
  "BRANCO",
  "ROSA",
  "ROXO",
  "LARANJA",
  "MARROM",
  "FELIZ",
  "TRISTE",
  "ALEGRE",
  "ZANGADO",
  "MEDO",
  "AMOR",
  "PAZ",
  "GUERRA",
  "VITÓRIA",
  "DERROTA",
  "FORTE",
  "FRACO",
  "RÁPIDO",
  "LENTO",
  "GRANDE",
  "PEQUENO",
  "ALTO",
  "BAIXO",
  "NOVO",
  "VELHO",
  "QUENTE",
  "FRIO",
  "DOCE",
  "SALGADO",
  "AMARGO",
  "AZEDO",
  "MÚSICA",
  "DANÇA",
  "FILME",
  "TEATRO",
  "LIVRO",
  "JORNAL",
  "REVISTA",
  "CARTA",
  "EMAIL",
  "INTERNET",
  "REDE",
  "SITE",
  "JOGO",
  "ESPORTE",
  "FUTEBOL",
  "BASQUETE",
  "TÊNIS",
  "NATAÇÃO",
  "CORRIDA",
  "BICICLETA",
  "MOTO",
  "ÔNIBUS",
  "TREM",
  "AVIÃO",
  "NAVIO",
  "BARCO",
  "PONTE",
  "ESTRADA",
  "CAMINHO",
  "TRILHA",
  "MAPA",
  "BÚSSOLA",
  "RELÓGIO",
  "TEMPO",
  "HORA",
  "MINUTO",
  "SEGUNDO",
  "DIA",
  "NOITE",
  "MANHÃ",
  "TARDE",
  "SEMANA",
];

// Configuração padrão do jogo
export const GAME_CONFIG = {
  TOTAL_CARDS: 25,
  BLUE_CARDS: 9,
  RED_CARDS: 8,
  NEUTRAL_CARDS: 7,
  ASSASSIN_CARDS: 1,
  GRID_SIZE: 5,
};

// Gerar cartas para uma nova partida
export function generateGameCards(): Card[] {
  // Selecionar 25 palavras aleatórias
  const selectedWords = getRandomItems(
    CODENAMES_WORDS,
    GAME_CONFIG.TOTAL_CARDS
  );

  const cardTypes: CardType[] = [
    ...Array(GAME_CONFIG.BLUE_CARDS).fill("blue"),
    ...Array(GAME_CONFIG.RED_CARDS).fill("red"),
    ...Array(GAME_CONFIG.NEUTRAL_CARDS).fill("neutral"),
    ...Array(GAME_CONFIG.ASSASSIN_CARDS).fill("assassin"),
  ] as CardType[];

  // Embaralhar os tipos
  const shuffledTypes = shuffleArray(cardTypes);

  // Criar cartas
  const cards: Card[] = selectedWords.map((word, index) => ({
    id: `card-${index}`,
    word: word,
    type: shuffledTypes[index],
    revealed: false,
    position: index,
  }));

  return cards;
}

// Verificar condições de vitória
export function checkWinCondition(cards: Card[]): {
  winner?: "blue" | "red";
  gameOver: boolean;
} {
  const revealedCards = cards.filter((card) => card.revealed);

  // Verificar se assassino foi revelado
  const assassinRevealed = revealedCards.some(
    (card) => card.type === "assassin"
  );
  if (assassinRevealed) {
    // O time que revelou o assassino perde
    // Para isso, precisaríamos saber qual time revelou (implementar depois)
    return { gameOver: true };
  }

  // Contar cartas reveladas por time
  const blueRevealed = revealedCards.filter(
    (card) => card.type === "blue"
  ).length;
  const redRevealed = revealedCards.filter(
    (card) => card.type === "red"
  ).length;

  // Verificar vitória por completar todas as cartas do time
  if (blueRevealed === GAME_CONFIG.BLUE_CARDS) {
    return { winner: "blue", gameOver: true };
  }

  if (redRevealed === GAME_CONFIG.RED_CARDS) {
    return { winner: "red", gameOver: true };
  }

  return { gameOver: false };
}

// Calcular cartas restantes para cada time
export function calculateRemainingCards(cards: Card[]) {
  const revealedCards = cards.filter((card) => card.revealed);
  const blueRevealed = revealedCards.filter(
    (card) => card.type === "blue"
  ).length;
  const redRevealed = revealedCards.filter(
    (card) => card.type === "red"
  ).length;

  return {
    blueLeft: GAME_CONFIG.BLUE_CARDS - blueRevealed,
    redLeft: GAME_CONFIG.RED_CARDS - redRevealed,
    blueRevealed,
    redRevealed,
  };
}

// Validar se é um movimento válido
export function isValidMove(
  cardId: string,
  cards: Card[],
  currentTeam: Team,
  playerTeam: Team,
  playerRole: Role,
  remainingGuesses: number
): { valid: boolean; reason?: string } {
  const card = cards.find((c) => c.id === cardId);

  if (!card) {
    return { valid: false, reason: "Carta não encontrada" };
  }

  if (card.revealed) {
    return { valid: false, reason: "Carta já foi revelada" };
  }

  if (playerRole === "spymaster") {
    return { valid: false, reason: "Spymaster não pode revelar cartas" };
  }

  if (currentTeam !== playerTeam) {
    return { valid: false, reason: "Não é a vez do seu time" };
  }

  if (remainingGuesses <= 0) {
    return {
      valid: false,
      reason: "Não há palpites restantes para este turno",
    };
  }

  return { valid: true };
}

// Processar revelação de carta
export function revealCard(cards: Card[], cardId: string): Card[] {
  return cards.map((card) =>
    card.id === cardId ? { ...card, revealed: true } : card
  );
}

// Verificar se jogador pode ver as cores das cartas (somente Spymasters)
export function canSeeCardColors(playerRole: Role): boolean {
  return playerRole === "spymaster";
}

// Verificar se jogador pode dar dicas
export function canGiveClue(
  playerRole: Role,
  currentTeam: Team,
  playerTeam: Team
): boolean {
  return playerRole === "spymaster" && currentTeam === playerTeam;
}

// Verificar se jogador pode fazer palpites
export function canMakeGuess(
  playerRole: Role,
  currentTeam: Team,
  playerTeam: Team
): boolean {
  return playerRole === "operative" && currentTeam === playerTeam;
}

// Criar uma nova dica
export function createClue(
  word: string,
  number: number,
  team: Team,
  playerId: string
): Clue {
  return {
    word: word.toUpperCase(),
    number,
    team,
    givenBy: playerId,
    givenAt: new Date(),
  };
}

// Calcular palpites restantes baseado na dica atual
export function calculateRemainingGuesses(
  currentClue: Clue | undefined,
  guessesUsed: number
): number {
  if (!currentClue) return 0;
  // Jogador pode fazer até (número da dica + 1) palpites
  return Math.max(0, currentClue.number + 1 - guessesUsed);
}

// Processar resultado de um palpite
export function processGuessResult(
  card: Card,
  guessingTeam: Team
): {
  correct: boolean;
  endTurn: boolean;
  gameOver: boolean;
  winner?: Team;
  reason: string;
} {
  // Carta assassina - fim de jogo imediato
  if (card.type === "assassin") {
    const winner = guessingTeam === "blue" ? "red" : "blue";
    return {
      correct: false,
      endTurn: true,
      gameOver: true,
      winner,
      reason: "Assassino revelado! Jogo terminou.",
    };
  }

  // Carta do time correto
  if (card.type === guessingTeam) {
    return {
      correct: true,
      endTurn: false,
      gameOver: false,
      reason: "Palpite correto! Pode continuar.",
    };
  }

  // Carta neutra ou do time adversário - passa a vez
  return {
    correct: false,
    endTurn: true,
    gameOver: false,
    reason:
      card.type === "neutral"
        ? "Carta neutra. Vez passa."
        : "Carta do time adversário. Vez passa.",
  };
}

// Verificar se o jogo terminou por completar todas as cartas
export function checkGameComplete(cards: Card[]): {
  gameOver: boolean;
  winner?: Team;
} {
  const revealedCards = cards.filter((card) => card.revealed);

  const blueRevealed = revealedCards.filter(
    (card) => card.type === "blue"
  ).length;
  const redRevealed = revealedCards.filter(
    (card) => card.type === "red"
  ).length;

  if (blueRevealed === GAME_CONFIG.BLUE_CARDS) {
    return { gameOver: true, winner: "blue" };
  }

  if (redRevealed === GAME_CONFIG.RED_CARDS) {
    return { gameOver: true, winner: "red" };
  }

  return { gameOver: false };
}

// Inicializar um novo jogo
export function initializeGame(): GameState {
  const cards = generateGameCards();

  return {
    phase: "waiting",
    cards,
    currentTeam: "blue", // Time azul sempre começa
    blueScore: 0,
    redScore: 0,
    blueCardsLeft: GAME_CONFIG.BLUE_CARDS,
    redCardsLeft: GAME_CONFIG.RED_CARDS,
    clueHistory: [],
    turnStartTime: new Date(),
  };
}

// Alterar turno para o próximo time
export function switchTurn(currentTeam: Team): Team {
  return currentTeam === "blue" ? "red" : "blue";
}

// Validar dica do Spymaster
export function validateClue(
  word: string,
  number: number,
  cards: Card[]
): { valid: boolean; reason?: string } {
  if (!word || word.trim().length === 0) {
    return { valid: false, reason: "Palavra da dica não pode estar vazia" };
  }

  if (number < 0 || number > 9) {
    return { valid: false, reason: "Número deve estar entre 0 e 9" };
  }

  // Verificar se a palavra da dica não está nas cartas não reveladas
  const unrevealedWords = cards
    .filter((card) => !card.revealed)
    .map((card) => card.word.toUpperCase());

  if (unrevealedWords.includes(word.toUpperCase())) {
    return {
      valid: false,
      reason: "A dica não pode ser uma palavra que está no tabuleiro",
    };
  }

  return { valid: true };
}

// Obter cartas filtradas baseado no role do jogador
export function getFilteredCards(cards: Card[], playerRole: Role): Card[] {
  if (playerRole === "spymaster") {
    // Spymaster vê todas as cores
    return cards;
  } else {
    // Operative vê apenas as cartas reveladas com suas cores
    // As não reveladas aparecem sem cor (cinza)
    return cards.map((card) => ({
      ...card,
      type: card.revealed ? card.type : "neutral", // Mostra como neutra/cinza se não revelada
    }));
  }
}
