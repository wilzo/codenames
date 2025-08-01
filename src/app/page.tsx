import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-6xl font-bold text-white mb-4">🎮 Codenames</h1>
        <p className="text-xl text-gray-300 mb-8">
          O jogo de dedução em equipe mais divertido!
        </p>
        <p className="text-gray-400 max-w-2xl mx-auto">
          Conecte pistas inteligentes para ajudar sua equipe a identificar seus
          agentes secretos. Cuidado para não escolher o assassino!
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 mb-12">
        <Card>
          <CardHeader>
            <CardTitle>🎲 Criar Nova Sala</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300 mb-4">
              Crie uma nova sala e convide seus amigos para jogar.
            </p>
            <Link href="/lobby">
              <Button size="lg" className="w-full">
                Criar Sala
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>🚪 Entrar em Sala</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300 mb-4">
              Já tem um código? Entre em uma sala existente.
            </p>
            <Link href="/join">
              <Button variant="secondary" size="lg" className="w-full">
                Entrar na Sala
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>📖 Como Jogar</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6 text-gray-300">
            <div>
              <h3 className="font-semibold text-white mb-2">🎯 Objetivo</h3>
              <p className="text-sm">
                Cada equipe deve encontrar todos os seus agentes usando as dicas
                do Spymaster.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">👥 Equipes</h3>
              <p className="text-sm">
                2 equipes: Azul vs Vermelho. Cada equipe tem 1 Spymaster e
                Operatives.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">🎭 Spymaster</h3>
              <p className="text-sm">
                Vê todas as cartas e dá dicas (1 palavra + número) para sua
                equipe.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-white mb-2">💀 Cuidado</h3>
              <p className="text-sm">
                Evite o Assassino! Quem clicar nele perde o jogo
                instantaneamente.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
