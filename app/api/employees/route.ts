export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      where: { active: true },
      orderBy: [{ shift: "asc" }, { name: "asc" }],
    });
    return NextResponse.json(employees);
  } catch (error) {
    console.error("Erro ao buscar funcionários:", error);
    return NextResponse.json(
      { error: "Erro ao buscar funcionários" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { name, shift } = body;

    if (!name || !shift) {
      return NextResponse.json(
        { error: "Nome e turno são obrigatórios" },
        { status: 400 }
      );
    }

    if (shift !== "morning" && shift !== "night") {
      return NextResponse.json(
        { error: "Turno deve ser 'morning' ou 'night'" },
        { status: 400 }
      );
    }

    const employee = await prisma.employee.create({
      data: { name, shift },
    });

    return NextResponse.json(employee, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar funcionário:", error);
    return NextResponse.json(
      { error: "Erro ao criar funcionário" },
      { status: 500 }
    );
  }
}
