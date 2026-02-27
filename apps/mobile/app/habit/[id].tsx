import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
} from "react-native"
import { useState, useEffect } from "react"
import { useLocalSearchParams, useRouter } from "expo-router"
import { useAuth } from "@/lib/auth-context"
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS, EMOTION_ICONS } from "@/lib/colors"
import { TRIGGER_EMOTIONS, EMOTION_LABELS, type TriggerEmotion } from "@repo/types"

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

interface HabitStats {
  habitId: string
  habitName: string
  unit: string
  dailyLimit: number
  totalOccurrences: number
  currentStreak: number
  bestStreak: number
  todayCount: number
  monthlyData: { date: string; count: number }[]
  triggerBreakdown: { emotion: string; count: number }[]
  reductionPercent: number
}

interface Occurrence {
  id: string
  loggedAt: string
  note: string | null
  triggerEmotion: string | null
  intensity: number | null
}

interface Habit {
  id: string
  name: string
  category: string
  unit: string
  dailyLimit: number
  description: string | null
}

export default function HabitDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const { token } = useAuth()

  const [habit, setHabit] = useState<Habit | null>(null)
  const [stats, setStats] = useState<HabitStats | null>(null)
  const [occurrences, setOccurrences] = useState<Occurrence[]>([])
  const [loading, setLoading] = useState(true)

  // Log modal
  const [logModal, setLogModal] = useState(false)
  const [logNote, setLogNote] = useState("")
  const [logEmotion, setLogEmotion] = useState<TriggerEmotion | "">("")
  const [logIntensity, setLogIntensity] = useState(0)
  const [logLoading, setLogLoading] = useState(false)

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
  }

  async function fetchData() {
    const [habitRes, statsRes, occsRes] = await Promise.all([
      fetch(`${API_BASE}/api/habits/${id}`, { headers }).then((r) => r.json()),
      fetch(`${API_BASE}/api/stats/${id}`, { headers }).then((r) => r.json()),
      fetch(`${API_BASE}/api/occurrences?habitId=${id}&limit=20`, { headers }).then((r) => r.json()),
    ])

    if (habitRes?.habit) setHabit(habitRes.habit)
    if (statsRes?.stats) setStats(statsRes.stats)
    if (occsRes?.occurrences) setOccurrences(occsRes.occurrences)
    setLoading(false)
  }

  useEffect(() => {
    if (id) fetchData()
  }, [id])

  async function handleLog() {
    if (!id) return
    setLogLoading(true)

    try {
      const res = await fetch(`${API_BASE}/api/occurrences`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          habitId: id,
          note: logNote || undefined,
          triggerEmotion: logEmotion || undefined,
          intensity: logIntensity || undefined,
        }),
      })

      if (res.ok) {
        Alert.alert("✅ Registrado", "Anotado correctamente")
        setLogModal(false)
        setLogNote("")
        setLogEmotion("")
        setLogIntensity(0)
        fetchData()
      } else {
        Alert.alert("Error", "No se pudo registrar")
      }
    } catch {
      Alert.alert("Error", "Error de conexión")
    } finally {
      setLogLoading(false)
    }
  }

  async function handleDeleteOcc(occId: string) {
    Alert.alert("Deshacer registro", "¿Eliminar este registro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          await fetch(`${API_BASE}/api/occurrences/${occId}`, { method: "DELETE", headers })
          setOccurrences((prev) => prev.filter((o) => o.id !== occId))
          fetchData()
        },
      },
    ])
  }

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.surface, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    )
  }

  if (!habit || !stats) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.surface, justifyContent: "center", alignItems: "center" }}>
        <Text style={{ color: COLORS.textMuted }}>Hábito no encontrado</Text>
      </View>
    )
  }

  const color = CATEGORY_COLORS[habit.category] || COLORS.textDim
  const icon = CATEGORY_ICONS[habit.category] || "⭕"
  const isOver = stats.todayCount > stats.dailyLimit

  // Mini bar chart
  const maxCount = Math.max(...stats.monthlyData.map((d) => d.count), stats.dailyLimit + 1, 1)
  const last14Days = stats.monthlyData.slice(-14)

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 100 }}>
        {/* Header */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: COLORS.textMuted, fontSize: 16 }}>← Atrás</Text>
          </TouchableOpacity>
        </View>

        {/* Habit info */}
        <View style={{ flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 24 }}>
          <View
            style={{
              width: 60,
              height: 60,
              borderRadius: 18,
              backgroundColor: `${color}20`,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 30 }}>{icon}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: COLORS.text, fontWeight: "800", fontSize: 22 }}>{habit.name}</Text>
            {habit.description && (
              <Text style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 2 }}>{habit.description}</Text>
            )}
          </View>
        </View>

        {/* Today status */}
        <View
          style={{
            backgroundColor: COLORS.bg,
            borderRadius: 18,
            padding: 16,
            marginBottom: 16,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>Hoy</Text>
            <Text style={{ color: COLORS.text, fontWeight: "800", fontSize: 32 }}>
              {stats.todayCount}
              <Text style={{ fontSize: 18, color: COLORS.textMuted, fontWeight: "400" }}>
                {" "}/ {stats.dailyLimit} {habit.unit}
              </Text>
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setLogModal(true)}
            style={{
              backgroundColor: COLORS.danger,
              borderRadius: 14,
              paddingHorizontal: 18,
              paddingVertical: 12,
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "700", fontSize: 14 }}>+ Lo hice</Text>
          </TouchableOpacity>
        </View>

        {/* Stats grid */}
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 20 }}>
          <StatsChip icon="🔥" label="Racha actual" value={`${stats.currentStreak}d`} />
          <StatsChip icon="🏆" label="Mejor racha" value={`${stats.bestStreak}d`} />
          <StatsChip icon="📉" label="Reducción" value={`${Math.max(0, stats.reductionPercent)}%`} success={stats.reductionPercent > 0} />
        </View>

        {/* Bar chart (last 14 days) */}
        <View
          style={{
            backgroundColor: COLORS.bg,
            borderRadius: 18,
            padding: 16,
            marginBottom: 20,
          }}
        >
          <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 16 }}>
            Últimos 14 días
          </Text>
          <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: 80 }}>
            {last14Days.map((d, i) => {
              const barH = (d.count / maxCount) * 70
              const isOverLimit = d.count > stats.dailyLimit
              return (
                <View key={i} style={{ flex: 1, alignItems: "center" }}>
                  <View
                    style={{
                      width: "100%",
                      height: Math.max(barH, 2),
                      backgroundColor: isOverLimit ? COLORS.danger : (barH > 0 ? color : "rgba(255,255,255,0.1)"),
                      borderRadius: 4,
                    }}
                  />
                  {i % 3 === 0 && (
                    <Text style={{ color: COLORS.textDim, fontSize: 8, marginTop: 4 }}>
                      {d.date.split("-").slice(1).join("/")}
                    </Text>
                  )}
                </View>
              )
            })}
          </View>
          {stats.dailyLimit > 0 && (
            <Text style={{ color: COLORS.accent, fontSize: 11, marginTop: 8 }}>
              Límite: {stats.dailyLimit} {habit.unit}/día
            </Text>
          )}
        </View>

        {/* Trigger breakdown */}
        {stats.triggerBreakdown.length > 0 && (
          <View style={{ backgroundColor: COLORS.bg, borderRadius: 18, padding: 16, marginBottom: 20 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 16 }}>
              ¿Qué te desencadena?
            </Text>
            {stats.triggerBreakdown.slice(0, 5).map((t) => {
              const total = stats.triggerBreakdown.reduce((a, b) => a + b.count, 0)
              const pct = Math.round((t.count / total) * 100)
              return (
                <View key={t.emotion} style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <Text style={{ fontSize: 20, width: 28 }}>{EMOTION_ICONS[t.emotion] || "🤷"}</Text>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                      <Text style={{ color: COLORS.text, fontSize: 13 }}>
                        {EMOTION_LABELS[t.emotion as keyof typeof EMOTION_LABELS] || t.emotion}
                      </Text>
                      <Text style={{ color: COLORS.textDim, fontSize: 12 }}>{t.count}x</Text>
                    </View>
                    <View style={{ height: 3, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 2 }}>
                      <View
                        style={{
                          height: 3,
                          width: `${pct}%`,
                          backgroundColor: COLORS.accent,
                          borderRadius: 2,
                        }}
                      />
                    </View>
                  </View>
                </View>
              )
            })}
          </View>
        )}

        {/* Recent occurrences */}
        <View style={{ backgroundColor: COLORS.bg, borderRadius: 18, padding: 16 }}>
          <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 16 }}>
            Registros recientes
          </Text>
          {occurrences.length === 0 ? (
            <Text style={{ color: COLORS.textDim, fontSize: 13, textAlign: "center", paddingVertical: 16 }}>
              Sin registros recientes 🎉
            </Text>
          ) : (
            occurrences.slice(0, 10).map((occ) => (
              <View
                key={occ.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                  gap: 12,
                }}
              >
                <Text style={{ fontSize: 20 }}>
                  {EMOTION_ICONS[occ.triggerEmotion || ""] || "📝"}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: COLORS.text, fontSize: 13 }}>
                    {occ.note || "Sin nota"}
                  </Text>
                  {occ.triggerEmotion && (
                    <Text style={{ color: COLORS.textMuted, fontSize: 11, marginTop: 2 }}>
                      {EMOTION_LABELS[occ.triggerEmotion as keyof typeof EMOTION_LABELS]}
                    </Text>
                  )}
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <Text style={{ color: COLORS.textDim, fontSize: 11 }}>
                    {new Date(occ.loggedAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                  </Text>
                  <TouchableOpacity onPress={() => handleDeleteOcc(occ.id)} style={{ marginTop: 6 }}>
                    <Text style={{ color: "rgba(239,68,68,0.5)", fontSize: 14 }}>↩</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Log Modal */}
      <Modal
        visible={logModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setLogModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
          <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 24 }}>
              <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: 20 }}>
                Lo hice de nuevo
              </Text>
              <TouchableOpacity onPress={() => setLogModal(false)}>
                <Text style={{ color: COLORS.textMuted, fontSize: 24 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 10 }}>
              ¿Qué te llevó a hacerlo?
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {TRIGGER_EMOTIONS.map((em) => (
                <TouchableOpacity
                  key={em}
                  onPress={() => setLogEmotion(logEmotion === em ? "" : em)}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: logEmotion === em ? COLORS.accent : COLORS.border,
                    backgroundColor: logEmotion === em ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.05)",
                    flexDirection: "row",
                    gap: 4,
                    alignItems: "center",
                  }}
                >
                  <Text>{EMOTION_ICONS[em]}</Text>
                  <Text style={{ color: logEmotion === em ? COLORS.accent : COLORS.textMuted, fontSize: 12 }}>
                    {EMOTION_LABELS[em].split("/")[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 10 }}>
              Intensidad
            </Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setLogIntensity(logIntensity === i ? 0 : i)}
                  style={{
                    flex: 1,
                    height: 44,
                    borderRadius: 10,
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: logIntensity >= i ? COLORS.accent : COLORS.border,
                    backgroundColor: logIntensity >= i ? "rgba(245,158,11,0.15)" : "rgba(255,255,255,0.05)",
                  }}
                >
                  <Text style={{ color: logIntensity >= i ? COLORS.accent : COLORS.textMuted, fontWeight: "700" }}>
                    {i}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 8 }}>Nota</Text>
            <TextInput
              value={logNote}
              onChangeText={setLogNote}
              placeholder="¿Qué estabas haciendo?"
              placeholderTextColor={COLORS.textDim}
              multiline
              numberOfLines={3}
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: 14,
                color: COLORS.text,
                fontSize: 14,
                borderWidth: 1,
                borderColor: COLORS.border,
                minHeight: 80,
                textAlignVertical: "top",
                marginBottom: 24,
              }}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => setLogModal(false)}
                style={{
                  flex: 1,
                  backgroundColor: "rgba(255,255,255,0.05)",
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: COLORS.textMuted, fontWeight: "600" }}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLog}
                disabled={logLoading}
                style={{
                  flex: 1,
                  backgroundColor: COLORS.danger,
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                  opacity: logLoading ? 0.7 : 1,
                }}
              >
                {logLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={{ color: "#fff", fontWeight: "700" }}>Registrar</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}

function StatsChip({
  icon,
  label,
  value,
  success,
}: {
  icon: string
  label: string
  value: string
  success?: boolean
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: success ? "rgba(16,185,129,0.1)" : COLORS.bg,
        borderRadius: 14,
        padding: 12,
      }}
    >
      <Text style={{ fontSize: 18, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: 20 }}>{value}</Text>
      <Text style={{ color: COLORS.textDim, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  )
}
