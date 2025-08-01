"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { validatePlayerName, validateRoomCode } from "@/lib/utils";

export default function JoinPage() {
  const [playerName, setPlayerName] = useState("");
  const [roomCode, setRoomCode] = useState("");
  const [isJoining, setIsJoining] = useState(false);
  const [errors, setErrors] = useState({ name: "", code: "" });
  const router = useRouter();

  const handleJoinRoom = async () => {
    setErrors({ name: "", code: "" });

    let hasErrors = false;
    const newErrors = { name: "", code: "" };

    if (!validatePlayerName(playerName)) {
      newErrors.name = "Nome deve ter entre 2 e 20 caracteres";
      hasErrors = true;
    }

    if (!validateRoomCode(roomCode.toUpperCase())) {
      newErrors.code = "Código deve ter 6 caracteres (letras e números)";
      hasErrors = true;
    }

    if (hasErrors) {
      setErrors(newErrors);
      return;
    }

    setIsJoining(true);

    try {
      // TODO: Aqui você vai verificar se a sala existe no Firebase
      console.log("Entrando na sala:", {
        playerName,
        roomCode: roomCode.toUpperCase(),
      });

      // Simular verificação da sala
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // TODO: Verificar se a sala existe e se há vagas
      const roomExists = true; // Simular verificação

      if (!roomExists) {
        setErrors({ ...errors, code: "Sala não encontrada" });
        return;
      }

      // Navegar para a sala
      router.push(
        `/game/${roomCode.toUpperCase()}?player=${encodeURIComponent(
          playerName
        )}`
      );
    } catch (err) {
      setErrors({
        ...errors,
        code: "Erro ao entrar na sala. Tente novamente.",
      });
      console.error("Erro:", err);
    } finally {
      setIsJoining(false);
    }
  };

  const formatRoomCode = (value: string) => {
    // Permitir apenas letras e números, máximo 6 caracteres
    const cleaned = value.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
    return cleaned.slice(0, 6);
  };

  const handleRoomCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatRoomCode(e.target.value);
    setRoomCode(formatted);
  };

  return (
    <div className="max-w-md mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="text-center">🚪 Entrar em Sala</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Input
              label="Seu Nome"
              placeholder="Digite seu nome..."
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              error={errors.name}
              maxLength={20}
            />
          </div>

          <div>
            <Input
              label="Código da Sala"
              placeholder="Ex: ABC123"
              value={roomCode}
              onChange={handleRoomCodeChange}
              error={errors.code}
              maxLength={6}
              style={{ textTransform: "uppercase" }}
            />
          </div>

          <Button
            onClick={handleJoinRoom}
            disabled={!playerName.trim() || !roomCode.trim() || isJoining}
            size="lg"
            className="w-full"
          >
            {isJoining ? "Entrando..." : "Entrar na Sala"}
          </Button>

          <div className="text-center">
            <p className="text-gray-400 text-sm">
              Peça o código da sala para o criador
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
