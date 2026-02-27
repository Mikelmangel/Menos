"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import toast from "react-hot-toast"

export function ProfileEditor({ currentName }: { currentName: string }) {
  const router = useRouter()
  const [name, setName] = useState(currentName)
  const [loading, setLoading] = useState(false)

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      })

      if (!res.ok) throw new Error()

      toast.success("Perfil actualizado")
      router.refresh()
    } catch {
      toast.error("Error al actualizar el perfil")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <div>
        <label className="block text-xs font-medium text-slate-400 mb-1.5">
          Nombre
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all text-sm"
        />
      </div>
      <button
        type="submit"
        disabled={loading || name === currentName}
        className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-900 font-semibold px-4 py-2.5 rounded-xl transition-all text-sm active:scale-95"
      >
        {loading ? "Guardando..." : "Guardar cambios"}
      </button>
    </form>
  )
}
