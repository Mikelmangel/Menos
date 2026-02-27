import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { notFound } from "next/navigation"
import { CATEGORY_COLORS, CATEGORY_ICONS, EMOTION_ICONS } from "@/lib/utils"
import { CATEGORY_LABELS, EMOTION_LABELS } from "@repo/types"
import { format, subDays, startOfDay, endOfDay, differenceInDays } from "date-fns"
import Link from "next/link"
import { HabitChart } from "@/components/habit-chart"
import { QuickLogButton } from "@/components/quick-log-button"
import { DeleteOccurrenceButton } from "@/components/delete-occurrence-button"

export default async function HabitDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const session = await auth()
  if (!session?.user?.id) return null

  const habit = await prisma.badHabit.findFirst({
    where: { id, userId: session.user.id },
  })

  if (!habit) notFound()

  const now = new Date()
  const thirtyDaysAgo = subDays(now, 29)

  // Get occurrences for last 30 days
  const occurrences = await prisma.occurrence.findMany({
    where: {
      habitId: id,
      userId: session.user.id,
      loggedAt: { gte: startOfDay(thirtyDaysAgo) },
    },
    orderBy: { loggedAt: "desc" },
  })

  // Build chart data
  const dailyMap: Record<string, number> = {}
  for (let i = 0; i < 30; i++) {
    const date = subDays(now, 29 - i)
    dailyMap[format(date, "yyyy-MM-dd")] = 0
  }
  occurrences.forEach((o) => {
    const key = format(new Date(o.loggedAt), "yyyy-MM-dd")
    if (key in dailyMap) dailyMap[key] = (dailyMap[key] || 0) + 1
  })

  const chartData = Object.entries(dailyMap).map(([date, count]) => ({
    date: format(new Date(date), "d/M"),
    count,
    limit: habit.dailyLimit,
  }))

  // Streaks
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
  for (let i = allDays.length - 1; i >= 0; i--) {
    const [, count] = allDays[i]!
    if (count <= habit.dailyLimit) currentStreak++
    else break
  }

  // Today
  const todayCount = dailyMap[format(now, "yyyy-MM-dd")] || 0
  const isOverLimit = todayCount > habit.dailyLimit

  // Total occurrences ever
  const totalCount = await prisma.occurrence.count({ where: { habitId: id } })

  // Trigger breakdown
  const triggers = occurrences.reduce(
    (acc, o) => {
      if (o.triggerEmotion) {
        acc[o.triggerEmotion] = (acc[o.triggerEmotion] || 0) + 1
      }
      return acc
    },
    {} as Record<string, number>
  )

  // Reduction
  const daysSinceStart = differenceInDays(now, habit.startDate)
  let reductionPercent = 0
  if (daysSinceStart >= 14) {
    const firstWeekEnd = new Date(habit.startDate)
    firstWeekEnd.setDate(firstWeekEnd.getDate() + 7)
    const firstWeekCount = await prisma.occurrence.count({
      where: {
        habitId: id,
        userId: session.user.id,
        loggedAt: { gte: habit.startDate, lt: firstWeekEnd },
      },
    })
    const lastWeekCount = await prisma.occurrence.count({
      where: {
        habitId: id,
        userId: session.user.id,
        loggedAt: { gte: subDays(now, 7) },
      },
    })
    if (firstWeekCount > 0) {
      reductionPercent = Math.round(
        ((firstWeekCount - lastWeekCount) / firstWeekCount) * 100
      )
    }
  }

  const color = CATEGORY_COLORS[habit.category] || "#6B7280"
  const icon = CATEGORY_ICONS[habit.category] || "⭕"

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link href="/habits" className="text-slate-400 hover:text-white transition-colors">
          ← Atrás
        </Link>
      </div>

      <div className="bg-white/5 border border-white/8 rounded-2xl p-6 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
              style={{ backgroundColor: `${color}20` }}
            >
              {icon}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{habit.name}</h1>
              {habit.description && (
                <p className="text-slate-400 text-sm mt-1">{habit.description}</p>
              )}
              <div className="flex items-center gap-3 mt-2">
                <span
                  className="text-xs px-2 py-1 rounded-lg font-medium"
                  style={{ backgroundColor: `${color}20`, color }}
                >
                  {CATEGORY_LABELS[habit.category as keyof typeof CATEGORY_LABELS] || "Otro"}
                </span>
                <span className="text-xs text-slate-500">
                  Desde {format(new Date(habit.startDate), "d MMM yyyy")}
                </span>
              </div>
            </div>
          </div>
          <QuickLogButton habitId={habit.id} habitName={habit.name} />
        </div>

        {/* Today's status */}
        <div className="mt-5 p-4 rounded-xl border border-white/5 bg-white/3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400">Hoy</p>
              <p className="text-3xl font-bold text-white mt-0.5">
                {todayCount}
                <span className="text-lg text-slate-500 font-normal">
                  {" "}/ {habit.dailyLimit} {habit.unit}
                </span>
              </p>
            </div>
            <div
              className={`text-right px-4 py-2 rounded-xl ${
                isOverLimit
                  ? "bg-red-500/20 text-red-400"
                  : todayCount === 0
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-amber-500/20 text-amber-400"
              }`}
            >
              <p className="text-2xl">
                {isOverLimit ? "⚠️" : todayCount === 0 ? "🎯" : "⚡"}
              </p>
              <p className="text-xs font-medium mt-0.5">
                {isOverLimit
                  ? "Excedido"
                  : todayCount === 0
                  ? "¡Limpio!"
                  : "En curso"}
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                isOverLimit ? "bg-red-500" : "bg-amber-500"
              }`}
              style={{
                width: `${Math.min((todayCount / Math.max(habit.dailyLimit, 1)) * 100, 100)}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatChip icon="🔥" label="Racha actual" value={`${currentStreak}d`} />
        <StatChip icon="🏆" label="Mejor racha" value={`${bestStreak}d`} />
        <StatChip icon="📊" label="Total registros" value={totalCount} />
        <StatChip
          icon="📉"
          label="Reducción"
          value={`${Math.max(0, reductionPercent)}%`}
          color={reductionPercent > 0 ? "green" : "default"}
        />
      </div>

      {/* Chart */}
      <div className="bg-white/5 border border-white/8 rounded-2xl p-5 mb-6">
        <h2 className="text-sm font-medium text-slate-400 mb-4">
          Últimos 30 días
        </h2>
        <HabitChart
          data={chartData}
          limit={habit.dailyLimit}
          color={color}
        />
      </div>

      {/* Trigger breakdown */}
      {Object.keys(triggers).length > 0 && (
        <div className="bg-white/5 border border-white/8 rounded-2xl p-5 mb-6">
          <h2 className="text-sm font-medium text-slate-400 mb-4">
            ¿Qué te desencadena?
          </h2>
          <div className="space-y-2">
            {Object.entries(triggers)
              .sort(([, a], [, b]) => b - a)
              .map(([emotion, count]) => {
                const total = Object.values(triggers).reduce((a, b) => a + b, 0)
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={emotion} className="flex items-center gap-3">
                    <span className="text-lg w-8">
                      {EMOTION_ICONS[emotion] || "🤷"}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-slate-300">
                          {EMOTION_LABELS[emotion as keyof typeof EMOTION_LABELS] || emotion}
                        </span>
                        <span className="text-xs text-slate-500">
                          {count}x ({pct}%)
                        </span>
                      </div>
                      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-500 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      )}

      {/* Recent occurrences */}
      <div className="bg-white/5 border border-white/8 rounded-2xl p-5">
        <h2 className="text-sm font-medium text-slate-400 mb-4">
          Registros recientes
        </h2>
        {occurrences.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">
            Sin registros en los últimos 30 días 🎉
          </p>
        ) : (
          <div className="space-y-2">
            {occurrences.slice(0, 20).map((occ) => (
              <div
                key={occ.id}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/3 hover:bg-white/5 transition-all group"
              >
                <span className="text-lg">
                  {EMOTION_ICONS[occ.triggerEmotion || ""] || "📝"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white">
                    {occ.note || "Sin nota"}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    {occ.triggerEmotion && (
                      <span className="text-xs text-slate-500">
                        {EMOTION_LABELS[occ.triggerEmotion as keyof typeof EMOTION_LABELS] || occ.triggerEmotion}
                      </span>
                    )}
                    {occ.intensity && (
                      <span className="text-xs text-slate-600">
                        Intensidad: {occ.intensity}/5
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="text-right">
                    <p className="text-xs text-slate-500">
                      {format(new Date(occ.loggedAt), "d MMM")}
                    </p>
                    <p className="text-xs text-slate-600">
                      {format(new Date(occ.loggedAt), "HH:mm")}
                    </p>
                  </div>
                  <DeleteOccurrenceButton occurrenceId={occ.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function StatChip({
  icon,
  label,
  value,
  color = "default",
}: {
  icon: string
  label: string
  value: string | number
  color?: "default" | "green" | "red"
}) {
  const colorClass =
    color === "green"
      ? "bg-emerald-500/10 border-emerald-500/20"
      : color === "red"
      ? "bg-red-500/10 border-red-500/20"
      : "bg-white/5 border-white/8"

  return (
    <div className={`rounded-xl p-3 border ${colorClass}`}>
      <p className="text-xl mb-1">{icon}</p>
      <p className="text-xl font-bold text-white">{value}</p>
      <p className="text-xs text-slate-500 mt-0.5">{label}</p>
    </div>
  )
}
