"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import toast from "react-hot-toast"
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@repo/types"
import { CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/utils"

const UNIT_SUGGESTIONS = [
  "veces", "cigarrillos", "copas", "horas", "vasos", "tazas", "snacks", "euros"
]

export default function NewHabitPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "OTHER" as Category,
    unit: "veces",
    dailyLimit: 1,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim()) {
      toast.error("El nombre es requerido")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/habits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || "Error al crear el hábito")
        return
      }

      toast.success(`"${form.name}" añadido`)
      router.push("/habits")
      router.refresh()
    } catch {
      toast.error("Error al crear el hábito")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-8">
        <Link
          href="/habits"
          className="text-slate-400 hover:text-white transition-colors"
        >
          ← Atrás
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white">Nuevo mal hábito</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            El primer paso es reconocerlo
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            ¿Qué hábito quieres eliminar? *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ej: Fumar, comer azúcar, redes sociales..."
            className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">
            Descripción (opcional)
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Por qué quieres eliminarlo, contexto..."
            rows={2}
            className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all resize-none"
          />
        </div>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">
            Categoría
          </label>
          <div className="grid grid-cols-4 gap-2">
            {CATEGORIES.map((cat) => {
              const icon = CATEGORY_ICONS[cat] || "⭕"
              const color = CATEGORY_COLORS[cat] || "#6B7280"
              const label = CATEGORY_LABELS[cat]
              const isSelected = form.category === cat

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm({ ...form, category: cat })}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl text-xs font-medium transition-all border ${
                    isSelected
                      ? "border-amber-500/50 text-amber-300"
                      : "border-white/10 text-slate-400 hover:bg-white/5"
                  }`}
                  style={
                    isSelected
                      ? { backgroundColor: `${color}20` }
                      : {}
                  }
                >
                  <span className="text-xl">{icon}</span>
                  <span className="leading-tight text-center">{label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Unit + Daily limit */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Unidad de medida
            </label>
            <input
              type="text"
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              placeholder="cigarrillos, veces..."
              className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {UNIT_SUGGESTIONS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setForm({ ...form, unit: u })}
                  className={`text-xs px-2 py-1 rounded-lg border transition-all ${
                    form.unit === u
                      ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                      : "bg-white/5 border-white/10 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">
              Límite diario (meta)
            </label>
            <input
              type="number"
              min={0}
              max={1000}
              value={form.dailyLimit}
              onChange={(e) =>
                setForm({ ...form, dailyLimit: parseInt(e.target.value) || 0 })
              }
              className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50 transition-all"
            />
            <p className="text-xs text-slate-500 mt-1.5">
              {form.dailyLimit === 0
                ? "Meta: Cero tolerancia"
                : `Meta: Máx. ${form.dailyLimit} ${form.unit}/día`}
            </p>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-4">
          <p className="text-xs text-amber-400/70 font-medium mb-1">
            Resumen
          </p>
          <p className="text-white text-sm">
            Voy a reducir{" "}
            <span className="font-semibold text-amber-300">
              {form.name || "[nombre]"}
            </span>{" "}
            a un máximo de{" "}
            <span className="font-semibold text-amber-300">
              {form.dailyLimit} {form.unit}
            </span>{" "}
            por día.
          </p>
        </div>

        <div className="flex gap-3 pt-2">
          <Link
            href="/habits"
            className="flex-1 bg-white/5 hover:bg-white/10 text-slate-400 font-medium py-3 rounded-xl transition-all text-center"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-900 font-semibold py-3 rounded-xl transition-all active:scale-95"
          >
            {loading ? "Creando..." : "Crear hábito"}
          </button>
        </div>
      </form>
    </div>
  )
}
