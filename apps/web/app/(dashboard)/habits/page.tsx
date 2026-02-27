import { auth } from "@/auth"
import { prisma } from "@repo/db"
import Link from "next/link"
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/utils"
import { CATEGORY_LABELS } from "@repo/types"
import { format } from "date-fns"
import { DeleteHabitButton } from "@/components/delete-habit-button"

export default async function HabitsPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const habits = await prisma.badHabit.findMany({
    where: { userId: session.user.id },
    include: {
      _count: { select: { occurrences: true } },
    },
    orderBy: { createdAt: "desc" },
  })

  const activeHabits = habits.filter((h) => !h.isArchived)
  const archivedHabits = habits.filter((h) => h.isArchived)

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Mis Hábitos</h1>
          <p className="text-slate-400 text-sm mt-1">
            {activeHabits.length} hábito{activeHabits.length !== 1 ? "s" : ""} activo
            {activeHabits.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/habits/new"
          className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-4 py-2.5 rounded-xl transition-all active:scale-95 text-sm"
        >
          + Nuevo hábito
        </Link>
      </div>

      {activeHabits.length === 0 ? (
        <div className="bg-white/5 border border-white/10 border-dashed rounded-2xl p-12 text-center">
          <p className="text-5xl mb-4">🌱</p>
          <h3 className="text-xl font-semibold text-white mb-2">
            Sin hábitos activos
          </h3>
          <p className="text-slate-400 mb-6">
            Añade tu primer mal hábito para empezar a eliminarlo
          </p>
          <Link
            href="/habits/new"
            className="inline-block bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-6 py-3 rounded-xl transition-all"
          >
            Crear mi primer hábito
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {activeHabits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}

      {/* Archived habits */}
      {archivedHabits.length > 0 && (
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-slate-400 mb-4 flex items-center gap-2">
            <span>🗃️</span> Archivados ({archivedHabits.length})
          </h2>
          <div className="space-y-2">
            {archivedHabits.map((habit) => (
              <HabitCard key={habit.id} habit={habit} archived />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function HabitCard({
  habit,
  archived = false,
}: {
  habit: {
    id: string
    name: string
    description: string | null
    category: string
    unit: string
    dailyLimit: number
    startDate: Date
    isArchived: boolean
    createdAt: Date
    _count: { occurrences: number }
  }
  archived?: boolean
}) {
  const color = CATEGORY_COLORS[habit.category] || "#6B7280"
  const icon = CATEGORY_ICONS[habit.category] || "⭕"
  const categoryLabel =
    CATEGORY_LABELS[habit.category as keyof typeof CATEGORY_LABELS] || "Otro"

  return (
    <div
      className={`bg-white/5 border border-white/8 rounded-2xl p-5 hover:bg-white/8 transition-all ${archived ? "opacity-50" : ""}`}
    >
      <div className="flex items-start gap-4">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
          style={{ backgroundColor: `${color}20` }}
        >
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div>
              <Link
                href={`/habits/${habit.id}`}
                className="font-semibold text-white hover:text-amber-300 transition-colors"
              >
                {habit.name}
              </Link>
              {habit.description && (
                <p className="text-slate-400 text-sm mt-0.5 line-clamp-1">
                  {habit.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Link
                href={`/habits/${habit.id}`}
                className="text-xs text-slate-500 hover:text-amber-400 transition-colors"
              >
                Ver →
              </Link>
              <DeleteHabitButton habitId={habit.id} habitName={habit.name} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-3">
            <span
              className="text-xs px-2 py-1 rounded-lg font-medium"
              style={{ backgroundColor: `${color}20`, color }}
            >
              {categoryLabel}
            </span>
            <span className="text-xs text-slate-500">
              Límite: {habit.dailyLimit} {habit.unit}/día
            </span>
            <span className="text-xs text-slate-600">
              {habit._count.occurrences} registros totales
            </span>
            <span className="text-xs text-slate-600">
              Desde {format(new Date(habit.startDate), "d MMM yyyy")}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
