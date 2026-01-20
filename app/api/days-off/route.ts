export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const where: any = {};
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate),
        lte: new Date(endDate),
      };
    }

    const daysOff = await prisma.dayOff.findMany({
      where,
      include: {
        employee: {
          select: { id: true, name: true, shift: true },
        },
      },
      orderBy: { date: "asc" },
    });

    return NextResponse.json(daysOff);
  } catch (error) {
    console.error("Erro ao buscar folgas:", error);
    return NextResponse.json(
      { error: "Erro ao buscar folgas" },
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
    const { employeeId, date, period } = body;

    if (!employeeId || !date || !period) {
      return NextResponse.json(
        { error: "Funcionário, data e período são obrigatórios" },
        { status: 400 }
      );
    }

    if (period !== "morning" && period !== "night") {
      return NextResponse.json(
        { error: "Período deve ser 'morning' ou 'night'" },
        { status: 400 }
      );
    }

    // Check if day off already exists
    const existingDayOff = await prisma.dayOff.findFirst({
      where: {
        employeeId,
        date: new Date(date),
        period,
      },
    });

    if (existingDayOff) {
      return NextResponse.json(
        { error: "Já existe uma folga cadastrada para este funcionário nesta data e período" },
        { status: 400 }
      );
    }

    const dayOff = await prisma.dayOff.create({
      data: {
        employeeId,
        date: new Date(date),
        period,
      },
      include: {
        employee: {
          select: { id: true, name: true, shift: true },
        },
      },
    });

    return NextResponse.json(dayOff, { status: 201 });
  } catch (error) {
    console.error("Erro ao criar folga:", error);
    return NextResponse.json(
      { error: "Erro ao criar folga" },
      { status: 500 }
    );
  }
}
