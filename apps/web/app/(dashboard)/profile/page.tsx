import { auth } from "@/auth"
import { prisma } from "@repo/db"
import { format } from "date-fns"
import { ProfileEditor } from "@/components/profile-editor"
import { SignOutButton } from "@/components/sign-out-button"

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user?.id) return null

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      createdAt: true,
      _count: {
        select: {
          habits: { where: { isArchived: false } },
          occurrences: true,
        },
      },
    },
  })

  if (!user) return null

  return (
    <div className="max-w-lg mx-auto animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Perfil</h1>
        <p className="text-slate-400 text-sm mt-1">
          Miembro desde {format(new Date(user.createdAt), "MMMM yyyy")}
        </p>
      </div>

      {/* Avatar + info */}
      <div className="bg-white/5 border border-white/8 rounded-2xl p-6 mb-5">
        <div className="flex items-center gap-5 mb-5">
          <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-400 text-2xl font-bold">
            {user.name?.charAt(0).toUpperCase() || "U"}
          </div>
          <div>
            <h2 className="text-xl font-semibold text-white">{user.name}</h2>
            <p className="text-slate-400 text-sm">{user.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/3 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-amber-400">
              {user._count.habits}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Hábitos activos</p>
          </div>
          <div className="bg-white/3 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-slate-300">
              {user._count.occurrences}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">Registros totales</p>
          </div>
        </div>
      </div>

      {/* Edit profile */}
      <div className="bg-white/5 border border-white/8 rounded-2xl p-6 mb-5">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">
          Editar perfil
        </h3>
        <ProfileEditor currentName={user.name || ""} />
      </div>

      {/* Danger zone */}
      <div className="bg-white/5 border border-white/8 rounded-2xl p-6">
        <h3 className="text-sm font-semibold text-slate-300 mb-4">Cuenta</h3>
        <div className="space-y-3">
          <SignOutButton />
          <DeleteAccountButton />
        </div>
      </div>
    </div>
  )
}

function DeleteAccountButton() {
  return (
    <form
      action={async () => {
        "use server"
        // This would trigger a client-side dialog
      }}
    >
      <button
        type="button"
        className="w-full text-left text-sm text-red-500/60 hover:text-red-400 px-3 py-2 rounded-xl hover:bg-red-500/5 transition-all"
        onClick={() => {
          if (typeof window !== "undefined") {
            if (confirm("¿Eliminar tu cuenta? Esta acción no se puede deshacer.")) {
              fetch("/api/user/profile", { method: "DELETE" }).then(() => {
                window.location.href = "/signin"
              })
            }
          }
        }}
      >
        Eliminar cuenta
      </button>
    </form>
  )
}
