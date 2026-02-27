import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { updateHabitSchema } from "@repo/types"

async function getHabitAndVerifyOwner(habitId: string, userId: string) {
  const habit = await prisma.badHabit.findUnique({
    where: { id: habitId },
  })

  if (!habit) return { error: "Hábito no encontrado", status: 404 }
  if (habit.userId !== userId) return { error: "No autorizado", status: 403 }

  return { habit }
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const result = await getHabitAndVerifyOwner(id, session.user.id)
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  const habit = await prisma.badHabit.findUnique({
    where: { id },
    include: {
      _count: { select: { occurrences: true } },
    },
  })

  return NextResponse.json({ habit })
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const result = await getHabitAndVerifyOwner(id, session.user.id)
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  try {
    const body = await req.json()
    const parsed = updateHabitSchema.safeParse(body)

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Datos inválidos" },
        { status: 400 }
      )
    }

    const habit = await prisma.badHabit.update({
      where: { id },
      data: {
        ...parsed.data,
        startDate: parsed.data.startDate
          ? new Date(parsed.data.startDate)
          : undefined,
      },
    })

    return NextResponse.json({ habit })
  } catch (error) {
    console.error("Update habit error:", error)
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const result = await getHabitAndVerifyOwner(id, session.user.id)
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status })
  }

  await prisma.badHabit.delete({ where: { id } })

  return NextResponse.json({ message: "Hábito eliminado" })
}
