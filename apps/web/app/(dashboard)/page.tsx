import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { getGreeting, CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/utils"
import Link from "next/link"
import { format, startOfDay, endOfDay, subDays } from "date-fns"
import { QuickLogButton } from "@/components/quick-log-button"

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const userId = session.user.id
  const today = new Date()
  const todayStart = startOfDay(today)
  const todayEnd = endOfDay(today)

  // Get active habits with today's occurrences
  const habits = await prisma.badHabit.findMany({
    where: { userId, isArchived: false },
    include: {
      occurrences: {
        where: { loggedAt: { gte: todayStart, lte: todayEnd } },
        orderBy: { loggedAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  })

  // Today's total occurrences
  const todayOccurrences = await prisma.occurrence.count({
    where: {
      userId,
      loggedAt: { gte: todayStart, lte: todayEnd },
    },
  })

  // Recent occurrences (last 5)
  const recentOccurrences = await prisma.occurrence.findMany({
    where: { userId },
    include: {
      habit: { select: { name: true, unit: true, category: true } },
    },
    orderBy: { loggedAt: "desc" },
    take: 5,
  })

  // Calculate best streak across all habits (simplified: days under limit)
  let bestStreakValue = 0
  for (const habit of habits) {
    let streak = 0
    let maxStreak = 0
    for (let i = 29; i >= 0; i--) {
      const date = subDays(today, i)
      const dayStart = startOfDay(date)
      const dayEnd = endOfDay(date)
      const count = await prisma.occurrence.count({
        where: {
          habitId: habit.id,
          userId,
          loggedAt: { gte: dayStart, lte: dayEnd },
        },
      })
      if (count <= habit.dailyLimit) {
        streak++
        if (streak > maxStreak) maxStreak = streak
      } else {
        streak = 0
      }
    }
    if (maxStreak > bestStreakValue) bestStreakValue = maxStreak
  }

  const habitsUnderLimit = habits.filter(
    (h) => h.occurrences.length <= h.dailyLimit
  ).length

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <p className="text-slate-400 text-sm">{getGreeting()},</p>
        <h1 className="text-3xl font-bold text-white mt-1">
          {session.user.name?.split(" ")[0] || "Usuario"} 👋
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {format(today, "EEEE, d MMMM yyyy")}
        </p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
        <StatCard
          label="Hábitos activos"
          value={habits.length}
          icon="📋"
          color="amber"
        />
        <StatCard
          label="Hoy registrados"
          value={todayOccurrences}
          icon="📝"
          color={todayOccurrences === 0 ? "green" : "red"}
        />
        <StatCard
          label="Mejor racha"
          value={`${bestStreakValue}d`}
          icon="🔥"
          color="amber"
        />
        <StatCard
          label="Bajo el límite"
          value={`${habitsUnderLimit}/${habits.length}`}
          icon="✅"
          color={habitsUnderLimit === habits.length ? "green" : "amber"}
        />
      </div>

      {/* Habits section */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-white">Mis hábitos hoy</h2>
          <Link
            href="/habits/new"
            className="text-sm text-amber-400 hover:text-amber-300 transition-colors font-medium"
          >
            + Añadir hábito
          </Link>
        </div>

        {habits.length === 0 ? (
          <div className="bg-white/5 border border-white/10 border-dashed rounded-2xl p-8 text-center">
            <p className="text-4xl mb-3">🌱</p>
            <h3 className="text-white font-semibold mb-1">¡Empieza ahora!</h3>
            <p className="text-slate-400 text-sm mb-4">
              Añade el primer hábito que quieres eliminar
            </p>
            <Link
              href="/habits/new"
              className="inline-block bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-5 py-2.5 rounded-xl transition-all"
            >
              Crear mi primer hábito
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => {
              const todayCount = habit.occurrences.length
              const isOverLimit = todayCount > habit.dailyLimit
              const progress = Math.min(
                (todayCount / Math.max(habit.dailyLimit, 1)) * 100,
                100
              )
              const color = CATEGORY_COLORS[habit.category] || "#6B7280"
              const icon = CATEGORY_ICONS[habit.category] || "⭕"

              return (
                <div
                  key={habit.id}
                  className="bg-white/5 border border-white/8 rounded-2xl p-4 hover:bg-white/8 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    {/* Icon + progress ring */}
                    <div className="relative w-12 h-12 flex-shrink-0">
                      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke="rgba(255,255,255,0.08)"
                          strokeWidth="3"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r="20"
                          fill="none"
                          stroke={isOverLimit ? "#EF4444" : color}
                          strokeWidth="3"
                          strokeDasharray={`${2 * Math.PI * 20}`}
                          strokeDashoffset={`${2 * Math.PI * 20 * (1 - progress / 100)}`}
                          strokeLinecap="round"
                          className="transition-all duration-700"
                        />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-lg">
                        {icon}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <Link
                          href={`/habits/${habit.id}`}
                          className="font-semibold text-white hover:text-amber-300 transition-colors truncate"
                        >
                          {habit.name}
                        </Link>
                        {isOverLimit && (
                          <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30 flex-shrink-0">
                            ¡Límite!
                          </span>
                        )}
                        {!isOverLimit && todayCount === 0 && (
                          <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/30 flex-shrink-0">
                            Limpio
                          </span>
                        )}
                      </div>
                      <p className="text-slate-500 text-sm">
                        {todayCount} / {habit.dailyLimit} {habit.unit} hoy
                      </p>
                    </div>

                    {/* Quick log */}
                    <QuickLogButton habitId={habit.id} habitName={habit.name} />
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Recent activity */}
      {recentOccurrences.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">
              Actividad reciente
            </h2>
            <Link
              href="/log"
              className="text-sm text-amber-400 hover:text-amber-300 transition-colors"
            >
              Ver todo →
            </Link>
          </div>

          <div className="space-y-2">
            {recentOccurrences.map((occ) => (
              <div
                key={occ.id}
                className="flex items-center gap-3 bg-white/3 rounded-xl p-3 border border-white/5"
              >
                <span className="text-xl">
                  {CATEGORY_ICONS[occ.habit?.category || "OTHER"] || "⭕"}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white font-medium truncate">
                    {occ.habit?.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {format(new Date(occ.loggedAt), "HH:mm")} —{" "}
                    {occ.note || "Sin nota"}
                  </p>
                </div>
                <span className="text-xs text-slate-600">
                  {format(new Date(occ.loggedAt), "d MMM")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string
  value: string | number
  icon: string
  color: "amber" | "green" | "red"
}) {
  const colorClasses = {
    amber: "bg-amber-500/10 border-amber-500/20 text-amber-400",
    green: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
    red: "bg-red-500/10 border-red-500/20 text-red-400",
  }

  return (
    <div className={`rounded-2xl p-4 border ${colorClasses[color]}`}>
      <div className="text-2xl mb-1">{icon}</div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-500 mt-0.5">{label}</div>
    </div>
  )
}
