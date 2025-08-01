# 🎮 Codenames - Multiplayer Game

Um jogo de dedução em equipe desenvolvido com Next.js, TypeScript e Firebase.

## 🚀 Como rodar o projeto

1. **Clone e instale as dependências:**

```bash
npm install
```

2. **Configure o Firebase:**

   - Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
   - Ative Firestore Database
   - Ative Authentication (opcional)
   - Copie as credenciais para `src/lib/firebase.ts`

3. **Rode em desenvolvimento:**

```bash
npm run dev
```

4. **Acesse:** [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
src/
├── app/                  # App Router (Next.js 13+)
│   ├── layout.tsx       # Layout principal
│   ├── page.tsx         # Página inicial
│   ├── lobby/           # Criar sala
│   ├── join/            # Entrar em sala
│   ├── game/[roomId]/   # Jogo (rota dinâmica)
│   └── api/rooms/       # API Routes
├── components/
│   ├── ui/              # Componentes básicos (Button, Input, Card)
│   └── game/            # Componentes do jogo
├── lib/
│   ├── firebase.ts      # Configuração Firebase
│   ├── utils.ts         # Utilitários gerais
│   └── game-logic.ts    # Lógica do jogo
├── types/
│   └── game.ts          # TypeScript types
└── globals.css          # Estilos globais
```

## 🎯 Roadmap de Desenvolvimento

### ✅ Dia 1 - Setup & Fundação (31/07)

- [x] Estrutura Next.js + TypeScript
- [x] Componentes UI básicos
- [x] Layout e páginas principais
- [x] Tipos TypeScript

### 🔄 Próximos passos (Dias 2-7)

- [ ] Integração Firebase real
- [ ] Sistema de salas multiplayer
- [ ] Lógica completa do jogo
- [ ] Interface polida
- [ ] Deploy

## 🛠️ Tecnologias

- **Next.js 14+** - Framework React
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **Firebase** - Backend (Firestore + Auth)
- **Vercel** - Deploy

## 🎮 Como Jogar

1. **Criar ou entrar em uma sala**
2. **Formar equipes:** Azul vs Vermelho
3. **Roles:** Spymaster (vê as cores) + Operatives
4. **Objetivo:** Encontrar todos os agentes da sua equipe
5. **Cuidado:** Evite o assassino!

## 📝 Todo

- [ ] Instalar Firebase SDK
- [ ] Configurar Firestore rules
- [ ] Implementar autenticação
- [ ] Sistema de chat
- [ ] Animações
- [ ] PWA
- [ ] Testes

## 🚀 Deploy

```bash
npm run build
npm run start
```

Ou deploy automático no Vercel conectando o repositório GitHub.
