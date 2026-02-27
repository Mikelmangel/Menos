import type { Metadata } from "next"
import "./globals.css"
import { Toaster } from "react-hot-toast"

export const metadata: Metadata = {
  title: "Menos — Elimina tus malos hábitos",
  description:
    "Menos te ayuda a reducir y eliminar malos hábitos con seguimiento inteligente y motivación real.",
  icons: {
    icon: "/favicon.ico",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#1e293b",
              color: "#f8fafc",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
            },
            success: {
              iconTheme: {
                primary: "#10B981",
                secondary: "#0F172A",
              },
            },
            error: {
              iconTheme: {
                primary: "#EF4444",
                secondary: "#0F172A",
              },
            },
          }}
        />
      </body>
    </html>
  )
}
