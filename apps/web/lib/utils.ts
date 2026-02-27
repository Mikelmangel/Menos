import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export function formatTime(date: string | Date): string {
  const d = new Date(date)
  return d.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export function formatDateTime(date: string | Date): string {
  return `${formatDate(date)} ${formatTime(date)}`
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return "Buenos días"
  if (hour < 18) return "Buenas tardes"
  return "Buenas noches"
}

export const CATEGORY_COLORS: Record<string, string> = {
  SUBSTANCE: "#EF4444",
  FOOD: "#F97316",
  SCREEN: "#8B5CF6",
  SOCIAL: "#3B82F6",
  SPENDING: "#EC4899",
  HEALTH: "#10B981",
  OTHER: "#6B7280",
}

export const CATEGORY_ICONS: Record<string, string> = {
  SUBSTANCE: "🚬",
  FOOD: "🍔",
  SCREEN: "📱",
  SOCIAL: "👥",
  SPENDING: "💸",
  HEALTH: "❤️",
  OTHER: "⭕",
}

export const EMOTION_ICONS: Record<string, string> = {
  STRESSED: "😤",
  BORED: "😑",
  ANXIOUS: "😰",
  TIRED: "😴",
  SOCIAL: "👥",
  CRAVING: "🔥",
  OTHER: "🤷",
}
