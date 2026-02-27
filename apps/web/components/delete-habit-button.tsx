"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export function DeleteHabitButton({
  habitId,
  habitName,
}: {
  habitId: string
  habitName: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    if (!confirm(`¿Eliminar "${habitName}"? Se borrarán todos sus registros.`)) return

    setLoading(true)
    try {
      const res = await fetch(`/api/habits/${habitId}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Error al eliminar")
      toast.success("Hábito eliminado")
      router.refresh()
    } catch {
      toast.error("Error al eliminar el hábito")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="text-xs text-red-500/50 hover:text-red-400 transition-colors disabled:opacity-30"
      title="Eliminar hábito"
    >
      {loading ? "..." : "✕"}
    </button>
  )
}
