import { auth } from "@/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { SignOutButton } from "@/components/sign-out-button"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session) redirect("/signin")

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-slate-900/50 border-r border-white/5 p-6 fixed h-full">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">
            <span className="text-amber-400">M</span>enos
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Menos malos hábitos</p>
        </div>

        <nav className="flex-1 space-y-1">
          <NavLink href="/dashboard" label="Dashboard" icon="🏠" />
          <NavLink href="/habits" label="Mis Hábitos" icon="📋" />
          <NavLink href="/log" label="Historial" icon="📊" />
          <NavLink href="/profile" label="Perfil" icon="👤" />
        </nav>

        <div className="border-t border-white/5 pt-4 mt-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 text-sm font-bold">
              {session.user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">
                {session.user?.name || "Usuario"}
              </p>
              <p className="text-xs text-slate-500 truncate">
                {session.user?.email}
              </p>
            </div>
          </div>
          <SignOutButton />
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Mobile header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-slate-900/50 border-b border-white/5 sticky top-0 z-40 backdrop-blur-sm">
          <h1 className="text-xl font-bold text-white">
            <span className="text-amber-400">M</span>enos
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/profile"
              className="w-8 h-8 bg-amber-500/20 rounded-full flex items-center justify-center text-amber-400 text-sm font-bold"
            >
              {session.user?.name?.charAt(0).toUpperCase() || "U"}
            </Link>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-8 pb-24 md:pb-8">
          {children}
        </div>

        {/* Mobile bottom nav */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-sm border-t border-white/5 px-2 py-2 z-50">
          <div className="flex justify-around">
            <MobileNavLink href="/dashboard" label="Inicio" icon="🏠" />
            <MobileNavLink href="/habits" label="Hábitos" icon="📋" />
            <MobileNavLink href="/log" label="Historial" icon="📊" />
            <MobileNavLink href="/profile" label="Perfil" icon="👤" />
          </div>
        </nav>
      </main>
    </div>
  )
}

function NavLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-all duration-200 group"
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </Link>
  )
}

function MobileNavLink({
  href,
  label,
  icon,
}: {
  href: string
  label: string
  icon: string
}) {
  return (
    <Link
      href={href}
      className="flex flex-col items-center gap-0.5 px-4 py-1 rounded-xl text-slate-400 hover:text-white transition-colors"
    >
      <span className="text-xl">{icon}</span>
      <span className="text-xs">{label}</span>
    </Link>
  )
}
