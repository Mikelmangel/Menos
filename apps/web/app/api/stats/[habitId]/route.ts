import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { format, subDays, startOfDay, endOfDay, differenceInDays } from "date-fns"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ habitId: string }> }
) {
  const { habitId } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 })
  }

  const habit = await prisma.badHabit.findFirst({
    where: { id: habitId, userId: session.user.id },
  })

  if (!habit) {
    return NextResponse.json({ error: "Hábito no encontrado" }, { status: 404 })
  }

  const now = new Date()
  const thirtyDaysAgo = subDays(now, 29)

  // Get all occurrences for the past 30 days
  const occurrences = await prisma.occurrence.findMany({
    where: {
      habitId,
      userId: session.user.id,
      loggedAt: { gte: startOfDay(thirtyDaysAgo) },
    },
    orderBy: { loggedAt: "asc" },
  })

  // Build daily data for chart
  const dailyMap: Record<string, number> = {}
  for (let i = 0; i < 30; i++) {
    const date = subDays(now, 29 - i)
    dailyMap[format(date, "yyyy-MM-dd")] = 0
  }

  occurrences.forEach((o) => {
    const key = format(o.loggedAt, "yyyy-MM-dd")
    if (key in dailyMap) dailyMap[key] = (dailyMap[key] || 0) + 1
  })

  const monthlyData = Object.entries(dailyMap).map(([date, count]) => ({
    date,
    count,
  }))

  const weeklyData = monthlyData.slice(-7)

  // Calculate streak (consecutive days at or under daily limit)
  let currentStreak = 0
  let bestStreak = 0
  let tempStreak = 0
  const allDays = Object.entries(dailyMap)

  for (const [, count] of allDays) {
    if (count <= habit.dailyLimit) {
      tempStreak++
      if (tempStreak > bestStreak) bestStreak = tempStreak
    } else {
      tempStreak = 0
    }
  }

  // Current streak (from today going backwards)
  for (let i = allDays.length - 1; i >= 0; i--) {
    const [, count] = allDays[i]!
    if (count <= habit.dailyLimit) {
      currentStreak++
    } else {
      break
    }
  }

  // Today's count
  const todayKey = format(now, "yyyy-MM-dd")
  const todayCount = dailyMap[todayKey] || 0

  // Total occurrences
  const totalOccurrences = await prisma.occurrence.count({
    where: { habitId, userId: session.user.id },
  })

  // Trigger breakdown
  const triggerRaw = await prisma.occurrence.groupBy({
    by: ["triggerEmotion"],
    where: { habitId, userId: session.user.id },
    _count: { triggerEmotion: true },
  })

  const triggerBreakdown = triggerRaw
    .filter((t) => t.triggerEmotion)
    .map((t) => ({
      emotion: t.triggerEmotion || "OTHER",
      count: t._count.triggerEmotion,
    }))

  // Reduction % (compare first 7 days vs last 7 days)
  const daysSinceStart = differenceInDays(now, habit.startDate)
  let reductionPercent = 0

  if (daysSinceStart >= 7) {
    const firstWeekEnd = new Date(habit.startDate)
    firstWeekEnd.setDate(firstWeekEnd.getDate() + 7)

    const firstWeekCount = await prisma.occurrence.count({
      where: {
        habitId,
        userId: session.user.id,
        loggedAt: { gte: habit.startDate, lt: firstWeekEnd },
      },
    })

    const lastWeekStart = subDays(now, 7)
    const lastWeekCount = await prisma.occurrence.count({
      where: {
        habitId,
        userId: session.user.id,
        loggedAt: { gte: lastWeekStart },
      },
    })

    if (firstWeekCount > 0) {
      reductionPercent = Math.round(
        ((firstWeekCount - lastWeekCount) / firstWeekCount) * 100
      )
    }
  }

  return NextResponse.json({
    stats: {
      habitId,
      habitName: habit.name,
      unit: habit.unit,
      dailyLimit: habit.dailyLimit,
      totalOccurrences,
      currentStreak,
      bestStreak,
      todayCount,
      weeklyData,
      monthlyData,
      triggerBreakdown,
      reductionPercent,
    },
  })
}
