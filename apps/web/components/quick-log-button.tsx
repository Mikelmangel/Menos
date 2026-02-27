"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"
import { TRIGGER_EMOTIONS, EMOTION_LABELS, type TriggerEmotion } from "@repo/types"
import { EMOTION_ICONS } from "@/lib/utils"

interface QuickLogButtonProps {
  habitId: string
  habitName: string
}

export function QuickLogButton({ habitId, habitName }: QuickLogButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [note, setNote] = useState("")
  const [emotion, setEmotion] = useState<TriggerEmotion | "">("")
  const [intensity, setIntensity] = useState<number>(0)

  async function handleLog() {
    setLoading(true)
    try {
      const res = await fetch("/api/occurrences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          habitId,
          note: note || undefined,
          triggerEmotion: emotion || undefined,
          intensity: intensity || undefined,
        }),
      })

      if (!res.ok) throw new Error("Error al registrar")

      toast.success(`Registrado en "${habitName}"`)
      setOpen(false)
      setNote("")
      setEmotion("")
      setIntensity(0)
      router.refresh()
    } catch {
      toast.error("Error al registrar")
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex-shrink-0 w-9 h-9 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-xl flex items-center justify-center text-red-400 transition-all active:scale-90 text-sm font-bold"
        title="Lo hice de nuevo"
      >
        +1
      </button>

      {/* Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false)
          }}
        >
          <div className="bg-slate-900 border border-white/10 rounded-3xl p-6 w-full max-w-sm animate-slide-up">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-red-500/20 rounded-xl flex items-center justify-center text-red-400 text-xl">
                😔
              </div>
              <div>
                <h3 className="font-semibold text-white">Lo hice de nuevo</h3>
                <p className="text-sm text-slate-400">{habitName}</p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Trigger emotion */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  ¿Qué te llevó a hacerlo?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TRIGGER_EMOTIONS.map((em) => (
                    <button
                      key={em}
                      onClick={() => setEmotion(emotion === em ? "" : em)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs transition-all border ${
                        emotion === em
                          ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                          : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/10"
                      }`}
                    >
                      <span>{EMOTION_ICONS[em]}</span>
                      <span className="leading-tight text-center">
                        {EMOTION_LABELS[em].split("/")[0]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Intensity */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Intensidad del antojo (1-5)
                </label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button
                      key={i}
                      onClick={() => setIntensity(intensity === i ? 0 : i)}
                      className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all border ${
                        intensity >= i
                          ? "bg-amber-500/20 border-amber-500/50 text-amber-400"
                          : "bg-white/5 border-white/10 text-slate-500 hover:bg-white/8"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </div>

              {/* Note */}
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-2">
                  Nota (opcional)
                </label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="¿Qué estabas haciendo?"
                  rows={2}
                  className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-600 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 resize-none transition-all"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setOpen(false)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-slate-400 font-medium py-3 rounded-xl transition-all"
              >
                Cancelar
              </button>
              <button
                onClick={handleLog}
                disabled={loading}
                className="flex-1 bg-red-500 hover:bg-red-400 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all active:scale-95"
              >
                {loading ? "..." : "Registrar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
