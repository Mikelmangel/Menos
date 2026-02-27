import { z } from "zod"

// Enums
export const CATEGORIES = [
  "SUBSTANCE",
  "FOOD",
  "SCREEN",
  "SOCIAL",
  "SPENDING",
  "HEALTH",
  "OTHER",
] as const

export const TRIGGER_EMOTIONS = [
  "STRESSED",
  "BORED",
  "ANXIOUS",
  "TIRED",
  "SOCIAL",
  "CRAVING",
  "OTHER",
] as const

export type Category = (typeof CATEGORIES)[number]
export type TriggerEmotion = (typeof TRIGGER_EMOTIONS)[number]

export const CATEGORY_LABELS: Record<Category, string> = {
  SUBSTANCE: "Sustancias",
  FOOD: "Comida",
  SCREEN: "Pantalla",
  SOCIAL: "Social",
  SPENDING: "Gastos",
  HEALTH: "Salud",
  OTHER: "Otro",
}

export const EMOTION_LABELS: Record<TriggerEmotion, string> = {
  STRESSED: "Estresado/a",
  BORED: "Aburrido/a",
  ANXIOUS: "Ansioso/a",
  TIRED: "Cansado/a",
  SOCIAL: "Presión social",
  CRAVING: "Antojo",
  OTHER: "Otro",
}

// Zod schemas
export const createHabitSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
  description: z.string().max(500).optional(),
  category: z.enum(CATEGORIES).default("OTHER"),
  unit: z.string().min(1, "La unidad es requerida").max(50),
  dailyLimit: z.number().int().min(0).max(1000),
  startDate: z.string().datetime().optional(),
})

export const updateHabitSchema = createHabitSchema.partial().extend({
  isArchived: z.boolean().optional(),
})

export const createOccurrenceSchema = z.object({
  habitId: z.string().cuid(),
  loggedAt: z.string().datetime().optional(),
  note: z.string().max(500).optional(),
  triggerEmotion: z.enum(TRIGGER_EMOTIONS).optional(),
  intensity: z.number().int().min(1).max(5).optional(),
})

export const signUpSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100),
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres"),
})

export const signInSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
})

// Types
export type CreateHabitInput = z.infer<typeof createHabitSchema>
export type UpdateHabitInput = z.infer<typeof updateHabitSchema>
export type CreateOccurrenceInput = z.infer<typeof createOccurrenceSchema>
export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>

// API response types
export type ApiHabit = {
  id: string
  name: string
  description: string | null
  category: string
  unit: string
  dailyLimit: number
  startDate: string
  isArchived: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    occurrences: number
  }
}

export type ApiOccurrence = {
  id: string
  habitId: string
  loggedAt: string
  note: string | null
  triggerEmotion: string | null
  intensity: number | null
  createdAt: string
  habit?: {
    id: string
    name: string
    unit: string
  }
}

export type HabitStats = {
  habitId: string
  habitName: string
  unit: string
  dailyLimit: number
  totalOccurrences: number
  currentStreak: number
  bestStreak: number
  todayCount: number
  weeklyData: { date: string; count: number }[]
  monthlyData: { date: string; count: number }[]
  triggerBreakdown: { emotion: string; count: number }[]
  reductionPercent: number
}

export type DashboardStats = {
  totalActiveHabits: number
  todayOccurrences: number
  bestStreak: number
  habitsUnderLimit: number
}
