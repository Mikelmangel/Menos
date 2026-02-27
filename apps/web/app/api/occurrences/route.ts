import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { createOccurrenceSchema } from "@repo/types"

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const habitId = searchParams.get("habitId")
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const limit = parseInt(searchParams.get("limit") || "50")

  const occurrences = await prisma.occurrence.findMany({
    where: {
      userId: session.user.id,
      ...(habitId ? { habitId } : {}),
      ...(from || to
        ? {
            loggedAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    include: {
      habit: {
        select: { id: true, name: true, unit: true, category: true },
      },
    },
    orderBy: { loggedAt: "desc" },
    take: limit,
  })

  return NextResponse.json({ occurrences })
}

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = createOccurrenceSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Datos inválidos" },
        { status: 400 }
      )
    }

    // Verify habit belongs to user
    const habit = await prisma.badHabit.findFirst({
      where: {
        id: parsed.data.habitId,
        userId: session.user.id,
      },
    })

    if (!habit) {
      return NextResponse.json(
        { error: "Hábito no encontrado" },
        { status: 404 }
      )
    }

    const occurrence = await prisma.occurrence.create({
      data: {
        habitId: parsed.data.habitId,
        userId: session.user.id,
        loggedAt: parsed.data.loggedAt
          ? new Date(parsed.data.loggedAt)
          : new Date(),
        note: parsed.data.note,
        triggerEmotion: parsed.data.triggerEmotion,
        intensity: parsed.data.intensity,
      },
      include: {
        habit: { select: { id: true, name: true, unit: true } },
      },
    })

    return NextResponse.json({ occurrence }, { status: 201 })
  } catch (error) {
    console.error("Create occurrence error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}
