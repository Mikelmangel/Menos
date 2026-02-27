import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { format, isToday, isYesterday } from "date-fns"
import { CATEGORY_ICONS, EMOTION_ICONS } from "@/lib/utils"
import { EMOTION_LABELS } from "@repo/types"
import { DeleteOccurrenceButton } from "@/components/delete-occurrence-button"

export default async function LogPage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const occurrences = await prisma.occurrence.findMany({
    where: { userId: session.user.id },
    include: {
      habit: {
        select: { id: true, name: true, unit: true, category: true },
      },
    },
    orderBy: { loggedAt: "desc" },
    take: 100,
  })

  // Group by date
  const grouped: Record<string, typeof occurrences> = {}
  for (const occ of occurrences) {
    const dateKey = format(new Date(occ.loggedAt), "yyyy-MM-dd")
    if (!grouped[dateKey]) grouped[dateKey] = []
    grouped[dateKey]!.push(occ)
  }

  function getDateLabel(dateKey: string): string {
    const date = new Date(dateKey)
    if (isToday(date)) return "Hoy"
    if (isYesterday(date)) return "Ayer"
    return format(date, "EEEE, d MMMM")
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Historial</h1>
        <p className="text-slate-400 text-sm mt-1">
          {occurrences.length} registros en total
        </p>
      </div>

      {occurrences.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📭</p>
          <h3 className="text-lg font-semibold text-white mb-2">
            Sin registros aún
          </h3>
          <p className="text-slate-400 text-sm">
            Cuando registres una ocurrencia, aparecerá aquí
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([dateKey, dayOccs]) => (
            <div key={dateKey}>
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-sm font-semibold text-slate-400 capitalize">
                  {getDateLabel(dateKey)}
                </h2>
                <span className="text-xs bg-white/5 text-slate-500 px-2 py-0.5 rounded-full">
                  {dayOccs.length} registro{dayOccs.length !== 1 ? "s" : ""}
                </span>
                <div className="flex-1 h-px bg-white/5" />
              </div>

              <div className="space-y-2">
                {dayOccs.map((occ) => (
                  <div
                    key={occ.id}
                    className="flex items-center gap-3 bg-white/5 border border-white/8 rounded-xl p-3 hover:bg-white/8 transition-all group"
                  >
                    <span className="text-xl w-8 text-center">
                      {CATEGORY_ICONS[occ.habit?.category || "OTHER"] || "⭕"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-white truncate">
                          {occ.habit?.name}
                        </p>
                        {occ.triggerEmotion && (
                          <span className="text-xs bg-white/5 text-slate-400 px-2 py-0.5 rounded-full flex items-center gap-1 flex-shrink-0">
                            <span>{EMOTION_ICONS[occ.triggerEmotion]}</span>
                            {EMOTION_LABELS[occ.triggerEmotion as keyof typeof EMOTION_LABELS]?.split("/")[0]}
                          </span>
                        )}
                        {occ.intensity && (
                          <span className="text-xs text-slate-600">
                            {Array.from({ length: occ.intensity }, () => "●").join("")}
                          </span>
                        )}
                      </div>
                      {occ.note && (
                        <p className="text-xs text-slate-500 mt-0.5 truncate">
                          {occ.note}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <p className="text-xs text-slate-600">
                        {format(new Date(occ.loggedAt), "HH:mm")}
                      </p>
                      <DeleteOccurrenceButton occurrenceId={occ.id} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
