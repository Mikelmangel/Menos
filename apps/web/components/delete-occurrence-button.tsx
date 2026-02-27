"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export function DeleteOccurrenceButton({
  occurrenceId,
}: {
  occurrenceId: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleDelete() {
    setLoading(true)
    try {
      const res = await fetch(`/api/occurrences/${occurrenceId}`, {
        method: "DELETE",
      })
      if (!res.ok) throw new Error()
      toast.success("Registro eliminado")
      router.refresh()
    } catch {
      toast.error("Error al eliminar")
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleDelete}
      disabled={loading}
      className="opacity-0 group-hover:opacity-100 text-red-500/50 hover:text-red-400 transition-all text-sm disabled:opacity-20 p-1"
      title="Deshacer registro"
    >
      {loading ? "..." : "↩"}
    </button>
  )
}
