// Types para o jogo Codenames

export type CardType = "blue" | "red" | "neutral" | "assassin";
export type Role = "spymaster" | "operative";
export type Team = "blue" | "red";
export type GamePhase = "waiting" | "playing" | "finished";

export interface Card {
  id: string;
  word: string;
  type: CardType;
  revealed: boolean;
  position: number; // 0-24 for 5x5 grid
}

export interface Player {
  id: string;
  name: string;
  team: Team;
  role: Role;
  ready: boolean;
  connected: boolean;
  isBot?: boolean;
}

export interface Room {
  id: string;
  code: string;
  players: Player[];
  maxPlayers: number;
  gameState: GameState;
  createdAt: Date;
  updatedAt: Date;
}

export interface GameState {
  phase: GamePhase;
  cards: Card[];
  currentTeam: Team;
  blueScore: number;
  redScore: number;
  blueCardsLeft: number;
  redCardsLeft: number;
  winner?: Team;
  currentClue?: Clue;
  clueHistory: Clue[];
  turnStartTime?: Date;
}

export interface Clue {
  word: string;
  number: number;
  team: Team;
  givenBy: string;
  givenAt: Date;
}

export interface ChatMessage {
  id: string;
  playerId: string;
  playerName: string;
  message: string;
  timestamp: Date;
  type: "message" | "system";
}

// Firebase document interfaces
export interface RoomDocument {
  code: string;
  players: { [playerId: string]: Player };
  gameState: GameState;
  settings: GameSettings;
  createdAt: Date; // Firebase Timestamp
  updatedAt: Date; // Firebase Timestamp
}

export interface GameSettings {
  timePerTurn?: number; // em segundos
  autoStart: boolean;
  allowSpectators: boolean;
}

// Utility types
export type GameAction =
  | { type: "REVEAL_CARD"; cardId: string; playerId: string }
  | { type: "GIVE_CLUE"; clue: Omit<Clue, "givenAt"> }
  | { type: "END_TURN"; team: Team }
  | { type: "START_GAME" }
  | { type: "RESET_GAME" };

export type RoomAction =
  | { type: "JOIN_ROOM"; player: Omit<Player, "ready" | "connected"> }
  | { type: "LEAVE_ROOM"; playerId: string }
  | { type: "TOGGLE_READY"; playerId: string }
  | { type: "CHANGE_TEAM"; playerId: string; team: Team }
  | { type: "CHANGE_ROLE"; playerId: string; role: Role };
