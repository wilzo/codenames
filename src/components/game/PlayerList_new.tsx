"use client";

import { Player } from "@/types/game";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

interface PlayerListProps {
  players: Player[];
  currentPlayerId?: string;
  onAddBot?: (team: "blue" | "red", role: "spymaster" | "operative") => void;
  onRemoveBot?: (playerId: string) => void;
  onMovePlayer?: (playerId: string, newTeam: "blue" | "red") => void;
  onSwitchRole?: (playerId: string) => void;
  canManagePlayers?: boolean;
  teamFilter?: "blue" | "red";
}

export function PlayerList({
  players,
  currentPlayerId,
  onAddBot,
  onRemoveBot,
  onMovePlayer,
  onSwitchRole,
  canManagePlayers = true,
  teamFilter,
}: PlayerListProps) {
  // Se há filtro de time, mostrar apenas esse time
  const filteredPlayers = teamFilter
    ? players.filter((p) => p.team === teamFilter)
    : players;

  const bluePlayers = filteredPlayers.filter((p) => p.team === "blue");
  const redPlayers = filteredPlayers.filter((p) => p.team === "red");

  // Verificar se cada time tem spymaster e operative
  const getTeamRoles = (teamPlayers: Player[]) => {
    const spymaster = teamPlayers.find((p) => p.role === "spymaster");
    const operatives = teamPlayers.filter((p) => p.role === "operative");
    return { spymaster, operatives };
  };

  const blueRoles = getTeamRoles(bluePlayers);
  const redRoles = getTeamRoles(redPlayers);

  const PlayerCard = ({
    player,
    teamColor,
  }: {
    player: Player;
    teamColor: "blue" | "red";
  }) => (
    <div
      className={`relative p-3 rounded-xl border-2 transition-all ${
        teamColor === "blue"
          ? "bg-blue-50 border-blue-200 hover:border-blue-300"
          : "bg-red-50 border-red-200 hover:border-red-300"
      } ${
        player.id === currentPlayerId ? "ring-2 ring-yellow-400 shadow-lg" : ""
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div
            className={`w-3 h-3 rounded-full ${
              teamColor === "blue" ? "bg-blue-500" : "bg-red-500"
            }`}
          ></div>
          <div>
            <div className="font-medium text-slate-800 flex items-center space-x-2">
              <span>{player.name}</span>
              {player.isBot && (
                <span className="text-xs bg-slate-200 px-1.5 py-0.5 rounded">
                  🤖
                </span>
              )}
              {player.id === currentPlayerId && (
                <span className="text-xs bg-yellow-200 text-yellow-800 px-1.5 py-0.5 rounded">
                  VOCÊ
                </span>
              )}
            </div>
            <div
              className={`text-sm font-medium ${
                player.role === "spymaster"
                  ? teamColor === "blue"
                    ? "text-blue-700"
                    : "text-red-700"
                  : "text-slate-600"
              }`}
            >
              {player.role === "spymaster" ? "🕵️ Spymaster" : "🔍 Operativo"}
            </div>
          </div>
        </div>

        {/* Controles do Jogador */}
        {canManagePlayers && (
          <div className="flex items-center space-x-1">
            {/* Trocar Papel */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSwitchRole?.(player.id)}
              className="text-xs px-2 py-1 h-auto hover:bg-slate-100"
              title="Trocar papel"
            >
              🔄
            </Button>

            {/* Mover Time (só para o próprio jogador) */}
            {player.id === currentPlayerId && !teamFilter && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  onMovePlayer?.(
                    player.id,
                    player.team === "blue" ? "red" : "blue"
                  )
                }
                className="text-xs px-2 py-1 h-auto hover:bg-slate-100"
                title={`Mover para time ${
                  player.team === "blue" ? "vermelho" : "azul"
                }`}
              >
                ↔️
              </Button>
            )}

            {/* Remover Bot */}
            {player.isBot && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRemoveBot?.(player.id)}
                className="text-xs px-2 py-1 h-auto hover:bg-red-100 text-red-600"
                title="Remover bot"
              >
                ❌
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );

  const TeamSection = ({
    team,
    players: teamPlayers,
  }: {
    team: "blue" | "red";
    players: Player[];
  }) => {
    const roles = getTeamRoles(teamPlayers);

    return (
      <div className="space-y-3">
        {/* Spymaster */}
        <div>
          <div className="text-sm font-medium text-slate-600 mb-2">
            🕵️ Spymaster
          </div>
          {roles.spymaster ? (
            <PlayerCard player={roles.spymaster} teamColor={team} />
          ) : (
            <div className="p-3 border-2 border-dashed border-slate-300 rounded-xl text-center text-slate-500">
              <div className="text-sm">Nenhum Spymaster</div>
              {canManagePlayers && onAddBot && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAddBot(team, "spymaster")}
                  className="mt-2 text-xs"
                >
                  + Adicionar Bot
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Operativos */}
        <div>
          <div className="text-sm font-medium text-slate-600 mb-2">
            🔍 Operativos
          </div>
          <div className="space-y-2">
            {roles.operatives.map((player) => (
              <PlayerCard key={player.id} player={player} teamColor={team} />
            ))}

            {/* Adicionar Operativo */}
            {canManagePlayers && onAddBot && (
              <div className="p-3 border-2 border-dashed border-slate-300 rounded-xl text-center">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAddBot(team, "operative")}
                  className="text-xs text-slate-600"
                >
                  + Adicionar Bot Operativo
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  // Se há filtro de time, mostrar apenas esse time
  if (teamFilter) {
    const teamPlayers = teamFilter === "blue" ? bluePlayers : redPlayers;
    return <TeamSection team={teamFilter} players={teamPlayers} />;
  }

  // Caso contrário, mostrar layout tradicional com ambos os times
  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Time Azul */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
            <span>Time Azul</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TeamSection team="blue" players={bluePlayers} />
        </CardContent>
      </Card>

      {/* Time Vermelho */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-500 rounded-full"></div>
            <span>Time Vermelho</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TeamSection team="red" players={redPlayers} />
        </CardContent>
      </Card>
    </div>
  );
}
