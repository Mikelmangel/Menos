import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@repo/db"

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const occurrence = await prisma.occurrence.findUnique({ where: { id } })

  if (!occurrence) {
    return NextResponse.json(
      { error: "Ocurrencia no encontrada" },
      { status: 404 }
    )
  }

  if (occurrence.userId !== session.user.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 })
  }

  await prisma.occurrence.delete({ where: { id } })

  return NextResponse.json({ message: "Ocurrencia eliminada" })
}
