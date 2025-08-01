"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { generateRoomCode, validatePlayerName } from "@/lib/utils";

export default function LobbyPage() {
  const [playerName, setPlayerName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleCreateRoom = async () => {
    setError("");

    if (!validatePlayerName(playerName)) {
      setError("Nome deve ter entre 2 e 20 caracteres");
      return;
    }

    setIsCreating(true);

    try {
      const roomCode = generateRoomCode();

      // TODO: Aqui você vai criar a sala no Firebase
      console.log("Criando sala:", { playerName, roomCode });

      // Simular delay de criação
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Navegar para a sala
      router.push(`/game/${roomCode}?player=${encodeURIComponent(playerName)}`);
    } catch (err) {
      setError("Erro ao criar sala. Tente novamente.");
      console.error("Erro:", err);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">🎲 Criar Nova Sala</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Input
              label="Seu Nome"
              placeholder="Digite seu nome..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              error={error}
              maxLength={20}
            />
          </div>

          <Button
            onClick={handleCreateRoom}
            disabled={!playerName.trim() || isCreating}
            size="lg"
            className="w-full"
          >
            {isCreating ? "Criando..." : "Criar Sala"}
          </Button>

          <div className="text-center">
            <p className="text-gray-400 text-sm">
              Um código único será gerado para sua sala
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
