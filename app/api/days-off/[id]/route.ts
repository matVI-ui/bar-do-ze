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
    const { employeeId, date, period } = body;

    // Check for conflicts
    if (employeeId && date && period) {
      const existingDayOff = await prisma.dayOff.findFirst({
        where: {
          employeeId,
          date: new Date(date),
          period,
          NOT: { id: params.id },
        },
      });

      if (existingDayOff) {
        return NextResponse.json(
          { error: "Já existe uma folga cadastrada para este funcionário nesta data e período" },
          { status: 400 }
        );
      }
    }

    const dayOff = await prisma.dayOff.update({
      where: { id: params.id },
      data: {
        ...(employeeId && { employeeId }),
        ...(date && { date: new Date(date) }),
        ...(period && { period }),
      },
      include: {
        employee: {
          select: { id: true, name: true, shift: true },
        },
      },
    });

    return NextResponse.json(dayOff);
  } catch (error) {
    console.error("Erro ao atualizar folga:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar folga" },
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

    await prisma.dayOff.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Folga removida" });
  } catch (error) {
    console.error("Erro ao remover folga:", error);
    return NextResponse.json(
      { error: "Erro ao remover folga" },
      { status: 500 }
    );
  }
}
