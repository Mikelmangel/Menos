import * as SecureStore from "expo-secure-store"

// Change this to your Next.js web app URL
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

export interface ApiResponse<T> {
  data?: T
  error?: string
}

async function getAuthToken(): Promise<string | null> {
  try {
    return await SecureStore.getItemAsync("auth_token")
  } catch {
    return null
  }
}

export async function setAuthToken(token: string): Promise<void> {
  await SecureStore.setItemAsync("auth_token", token)
}

export async function removeAuthToken(): Promise<void> {
  await SecureStore.deleteItemAsync("auth_token")
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<{ data: T | null; error: string | null }> {
  try {
    const token = await getAuthToken()

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
        ...options.headers,
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return { data: null, error: data.error || "Error del servidor" }
    }

    return { data, error: null }
  } catch (err) {
    return { data: null, error: "Error de conexión" }
  }
}

// Auth
export async function signIn(email: string, password: string) {
  return request<{ token: string; user: object }>("/api/auth/callback/credentials", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
}

// Habits
export async function getHabits() {
  return request<{ habits: object[] }>("/api/habits")
}

export async function createHabit(data: object) {
  return request<{ habit: object }>("/api/habits", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function deleteHabit(id: string) {
  return request<{ message: string }>(`/api/habits/${id}`, {
    method: "DELETE",
  })
}

// Occurrences
export async function getOccurrences(habitId?: string) {
  const query = habitId ? `?habitId=${habitId}` : ""
  return request<{ occurrences: object[] }>(`/api/occurrences${query}`)
}

export async function createOccurrence(data: object) {
  return request<{ occurrence: object }>("/api/occurrences", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function deleteOccurrence(id: string) {
  return request<{ message: string }>(`/api/occurrences/${id}`, {
    method: "DELETE",
  })
}

// Stats
export async function getStats(habitId: string) {
  return request<{ stats: object }>(`/api/stats/${habitId}`)
}

// Profile
export async function getProfile() {
  return request<{ user: object }>("/api/user/profile")
}
