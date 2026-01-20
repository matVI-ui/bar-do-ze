export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const body = await request.json();
    const { name, shift, active } = body;

    const employee = await prisma.employee.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(shift && { shift }),
        ...(typeof active === "boolean" && { active }),
      },
    });

    return NextResponse.json(employee);
  } catch (error) {
    console.error("Erro ao atualizar funcionário:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar funcionário" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    await prisma.employee.update({
      where: { id: params.id },
      data: { active: false },
    });

    return NextResponse.json({ message: "Funcionário removido" });
  } catch (error) {
    console.error("Erro ao remover funcionário:", error);
    return NextResponse.json(
      { error: "Erro ao remover funcionário" },
      { status: 500 }
    );
  }
}
