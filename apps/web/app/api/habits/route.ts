import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { createHabitSchema } from "@repo/types"

export async function GET() {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const habits = await prisma.badHabit.findMany({
    where: {
      userId: session.user.id,
      isArchived: false,
    },
    include: {
      _count: {
        select: { occurrences: true },
      },
      occurrences: {
        where: {
          loggedAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
        select: { id: true },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json({ habits })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = createHabitSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Datos inválidos" },
        { status: 400 }
      )
    }

    const habit = await prisma.badHabit.create({
      data: {
        userId: session.user.id,
        name: parsed.data.name,
        description: parsed.data.description,
        category: parsed.data.category,
        unit: parsed.data.unit,
        dailyLimit: parsed.data.dailyLimit,
        startDate: parsed.data.startDate
          ? new Date(parsed.data.startDate)
          : new Date(),
      },
    })

    return NextResponse.json({ habit }, { status: 201 })
  } catch (error) {
    console.error("Create habit error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
