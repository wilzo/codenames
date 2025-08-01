# Fluxo do Jogo Codenames - Implementação

## Como usar as novas funções implementadas

### 1. Iniciando o jogo

```typescript
// Criar um novo jogo
const gameState = initializeGame();

// As cartas são geradas automaticamente
// Time azul sempre começa primeiro
```

### 2. Visão das cartas por role

#### Para Spymasters:

```typescript
// Spymaster vê todas as cores
const spymasterCards = getFilteredCards(gameState.cards, "spymaster");
// Retorna cartas com cores reais: blue, red, neutral, assassin
```

#### Para Operatives:

```typescript
// Operative vê cartas cinzas (exceto as já reveladas)
const operativeCards = getFilteredCards(gameState.cards, "operative");
// Cartas não reveladas aparecem como 'neutral' (cinza)
// Cartas reveladas mostram sua cor real
```

### 3. Spymaster dando dica

```typescript
// Verificar se pode dar dica
const canGive = canGiveClue("spymaster", gameState.currentTeam, playerTeam);

// Validar a dica
const validation = validateClue("UVA", 2, gameState.cards);
if (validation.valid) {
  // Criar dica
  const clue = createClue("UVA", 2, gameState.currentTeam, playerId);

  // Atualizar gameState
  gameState.currentClue = clue;
  gameState.clueHistory.push(clue);
}
```

### 4. Operative fazendo palpites

```typescript
// Calcular palpites restantes
const remainingGuesses = calculateRemainingGuesses(
  gameState.currentClue,
  guessesUsed
);

// Verificar se pode fazer palpite
const canGuess = canMakeGuess("operative", gameState.currentTeam, playerTeam);

// Validar movimento
const moveValidation = isValidMove(
  cardId,
  gameState.cards,
  gameState.currentTeam,
  playerTeam,
  "operative",
  remainingGuesses
);

if (moveValidation.valid) {
  // Revelar carta
  const updatedCards = revealCard(gameState.cards, cardId);
  const card = updatedCards.find((c) => c.id === cardId)!;

  // Processar resultado
  const result = processGuessResult(card, gameState.currentTeam);

  if (result.gameOver) {
    // Jogo terminou
    gameState.phase = "finished";
    gameState.winner = result.winner;
  } else if (result.endTurn) {
    // Passar a vez
    gameState.currentTeam = switchTurn(gameState.currentTeam);
    gameState.currentClue = undefined;
  }
  // Se result.correct === true, continua o turno
}
```

### 5. Sistema de turnos

#### Regras implementadas:

- **Dica "UVA 2"** = jogador pode fazer até **3 palpites** (número + 1)
- **Acerto**: continua fazendo palpites (até o limite)
- **Carta neutra**: passa a vez imediatamente
- **Carta do adversário**: passa a vez imediatamente
- **Assassino**: fim de jogo, time adversário ganha

#### Verificação de vitória:

```typescript
// Verificar se jogo terminou por completar cartas
const gameComplete = checkGameComplete(gameState.cards);
if (gameComplete.gameOver) {
  gameState.phase = "finished";
  gameState.winner = gameComplete.winner;
}
```

## Exemplo de uma rodada completa:

1. **Spymaster Azul** vê cartas: GATO(blue), CASA(blue), MESA(red), ASSASSINO(assassin)
2. **Spymaster** digita: "ANIMAL 1"
3. **Operative Azul** vê todas as cartas cinzas, recebe dica "ANIMAL 1"
4. **Operative** tem direito a 2 palpites (1 + 1)
5. **Operative** clica em GATO → acerta (blue) → pode continuar
6. **Operative** clica em MESA → erra (red) → passa a vez para time vermelho
7. Agora é a vez do **Time Vermelho**

## Funções principais implementadas:

- `canSeeCardColors()` - Determina se vê cores
- `canGiveClue()` - Pode dar dica
- `canMakeGuess()` - Pode fazer palpite
- `createClue()` - Criar nova dica
- `validateClue()` - Validar dica
- `processGuessResult()` - Processar resultado do palpite
- `getFilteredCards()` - Filtrar cartas por role
- `calculateRemainingGuesses()` - Calcular palpites restantes
- `switchTurn()` - Alternar turnos
- `initializeGame()` - Inicializar jogo
