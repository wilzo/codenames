// Utilitários para classes CSS
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

// Gerar código de sala único
export function generateRoomCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

// Embaralhar array
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Selecionar itens aleatórios de um array
export function getRandomItems<T>(array: T[], count: number): T[] {
  const shuffled = shuffleArray(array);
  return shuffled.slice(0, count);
}

// Verificar se o jogo pode começar
export function canStartGame(playerCount: number): boolean {
  return playerCount >= 2 && playerCount <= 8 && playerCount % 2 === 0;
}

// Distribuir roles automaticamente
export function distributeRoles(playerCount: number) {
  const roles = [];
  const playersPerTeam = playerCount / 2;

  // Para cada time: 1 spymaster + (n-1) operatives
  for (let i = 0; i < playersPerTeam; i++) {
    roles.push({
      team: "blue" as const,
      role: i === 0 ? ("spymaster" as const) : ("operative" as const),
    });
    roles.push({
      team: "red" as const,
      role: i === 0 ? ("spymaster" as const) : ("operative" as const),
    });
  }

  return shuffleArray(roles);
}

// Formatar tempo
export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// Validar nome do jogador
export function validatePlayerName(name: string): boolean {
  return name.trim().length >= 2 && name.trim().length <= 20;
}

// Validar código de sala
export function validateRoomCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code);
}
