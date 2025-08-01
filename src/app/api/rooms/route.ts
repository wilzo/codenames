import { NextRequest, NextResponse } from "next/server";
import { generateRoomCode } from "@/lib/utils";

// POST /api/rooms - Criar nova sala
export async function POST(request: NextRequest) {
  try {
    const { playerName } = await request.json();

    if (!playerName || playerName.trim().length < 2) {
      return NextResponse.json(
        { error: "Nome do jogador é obrigatório" },
        { status: 400 }
      );
    }

    const roomCode = generateRoomCode();

    // TODO: Criar sala no Firebase
    console.log("Criando sala:", { playerName, roomCode });

    return NextResponse.json({
      roomCode,
      message: "Sala criada com sucesso!",
    });
  } catch (error) {
    console.error("Erro ao criar sala:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}

// GET /api/rooms - Listar salas ativas (opcional)
export async function GET() {
  try {
    // TODO: Buscar salas ativas no Firebase
    const rooms: unknown[] = []; // Placeholder

    return NextResponse.json({ rooms });
  } catch (error) {
    console.error("Erro ao buscar salas:", error);
    return NextResponse.json(
      { error: "Erro interno do servidor" },
      { status: 500 }
    );
  }
}
