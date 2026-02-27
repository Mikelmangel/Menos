"use client"

import { signOut } from "next-auth/react"
import toast from "react-hot-toast"

export function SignOutButton() {
  return (
    <button
      onClick={() => {
        toast("Hasta pronto 👋")
        setTimeout(() => signOut({ callbackUrl: "/signin" }), 800)
      }}
      className="w-full text-left text-sm text-slate-500 hover:text-slate-300 px-3 py-2 rounded-xl hover:bg-white/5 transition-all"
    >
      Cerrar sesión
    </button>
  )
}
