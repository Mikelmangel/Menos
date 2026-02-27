import React, { createContext, useContext, useState, useEffect } from "react"
import * as SecureStore from "expo-secure-store"

interface User {
  id: string
  name: string | null
  email: string
  image?: string | null
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<{ error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadStoredAuth()
  }, [])

  async function loadStoredAuth() {
    try {
      const storedToken = await SecureStore.getItemAsync("auth_token")
      const storedUser = await SecureStore.getItemAsync("auth_user")

      if (storedToken && storedUser) {
        setToken(storedToken)
        setUser(JSON.parse(storedUser))
      }
    } catch {
      // ignore
    } finally {
      setIsLoading(false)
    }
  }

  async function signIn(
    email: string,
    password: string
  ): Promise<{ error?: string }> {
    try {
      // Get CSRF token
      const csrfRes = await fetch(`${API_BASE_URL}/api/auth/csrf`)
      const { csrfToken } = await csrfRes.json()

      // Sign in
      const res = await fetch(`${API_BASE_URL}/api/auth/callback/credentials`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          email,
          password,
          csrfToken,
          callbackUrl: `${API_BASE_URL}/dashboard`,
          json: "true",
        }).toString(),
        redirect: "manual",
      })

      // Extract session token from cookies
      const cookies = res.headers.get("set-cookie") || ""
      const sessionMatch =
        cookies.match(/next-auth\.session-token=([^;]+)/) ||
        cookies.match(/next-auth\.session-token\.([^=]+)=([^;]+)/)

      if (!sessionMatch) {
        return { error: "Email o contraseña incorrectos" }
      }

      const sessionToken = sessionMatch[1]

      // Get user profile
      const profileRes = await fetch(`${API_BASE_URL}/api/user/profile`, {
        headers: {
          Cookie: `next-auth.session-token=${sessionToken}`,
        },
      })

      if (!profileRes.ok) {
        return { error: "Error al obtener perfil" }
      }

      const { user: userData } = await profileRes.json()

      await SecureStore.setItemAsync("auth_token", sessionToken!)
      await SecureStore.setItemAsync("auth_user", JSON.stringify(userData))

      setToken(sessionToken!)
      setUser(userData)

      return {}
    } catch (err) {
      return { error: "Error de conexión con el servidor" }
    }
  }

  async function signOut() {
    await SecureStore.deleteItemAsync("auth_token")
    await SecureStore.deleteItemAsync("auth_user")
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, token, isLoading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
