import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native"
import { useState, useEffect, useCallback } from "react"
import { useRouter } from "expo-router"
import { useAuth } from "@/lib/auth-context"
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS, EMOTION_ICONS } from "@/lib/colors"
import { TRIGGER_EMOTIONS, EMOTION_LABELS, type TriggerEmotion } from "@repo/types"
import * as SecureStore from "expo-secure-store"

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

interface Habit {
  id: string
  name: string
  category: string
  unit: string
  dailyLimit: number
  occurrences: { id: string }[]
}

interface RecentOcc {
  id: string
  loggedAt: string
  note: string | null
  habit: { name: string; category: string }
}

function useApiRequest() {
  const { token } = useAuth()

  async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T | null> {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
          ...options.headers,
        },
      })
      if (!res.ok) return null
      return res.json()
    } catch {
      return null
    }
  }

  return apiRequest
}

export default function DashboardTab() {
  const { user } = useAuth()
  const router = useRouter()
  const apiRequest = useApiRequest()

  const [habits, setHabits] = useState<Habit[]>([])
  const [recentOccs, setRecentOccs] = useState<RecentOcc[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  // Quick log modal
  const [logModal, setLogModal] = useState<{ open: boolean; habitId: string; habitName: string }>({
    open: false,
    habitId: "",
    habitName: "",
  })
  const [logNote, setLogNote] = useState("")
  const [logEmotion, setLogEmotion] = useState<TriggerEmotion | "">("")
  const [logIntensity, setLogIntensity] = useState(0)
  const [logLoading, setLogLoading] = useState(false)

  const fetchData = useCallback(async () => {
    const [habitsRes, occsRes] = await Promise.all([
      apiRequest<{ habits: Habit[] }>("/api/habits"),
      apiRequest<{ occurrences: RecentOcc[] }>("/api/occurrences?limit=5"),
    ])

    if (habitsRes?.habits) setHabits(habitsRes.habits)
    if (occsRes?.occurrences) setRecentOccs(occsRes.occurrences)
    setLoading(false)
    setRefreshing(false)
  }, [apiRequest])

  useEffect(() => {
    fetchData()
  }, [])

  const onRefresh = () => {
    setRefreshing(true)
    fetchData()
  }

  async function handleLog() {
    if (!logModal.habitId) return
    setLogLoading(true)

    const res = await apiRequest<{ occurrence: object }>("/api/occurrences", {
      method: "POST",
      body: JSON.stringify({
        habitId: logModal.habitId,
        note: logNote || undefined,
        triggerEmotion: logEmotion || undefined,
        intensity: logIntensity || undefined,
      }),
    })

    setLogLoading(false)

    if (res) {
      Alert.alert("✅ Registrado", `Anotado en "${logModal.habitName}"`)
      setLogModal({ open: false, habitId: "", habitName: "" })
      setLogNote("")
      setLogEmotion("")
      setLogIntensity(0)
      fetchData()
    } else {
      Alert.alert("Error", "No se pudo registrar")
    }
  }

  const greeting =
    new Date().getHours() < 12
      ? "Buenos días"
      : new Date().getHours() < 18
      ? "Buenas tardes"
      : "Buenas noches"

  const todayOccs = habits.reduce((sum, h) => sum + h.occurrences.length, 0)
  const habitsUnderLimit = habits.filter(
    (h) => h.occurrences.length <= h.dailyLimit
  ).length

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    )
  }

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.accent} />}
      >
        {/* Header */}
        <Text style={{ color: COLORS.textMuted, fontSize: 14 }}>{greeting},</Text>
        <Text style={{ color: COLORS.text, fontSize: 28, fontWeight: "800", marginTop: 2 }}>
          {user?.name?.split(" ")[0] || "Usuario"} 👋
        </Text>

        {/* Stats row */}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 20, marginBottom: 24 }}>
          <StatCard label="Hábitos" value={habits.length} icon="📋" />
          <StatCard label="Hoy" value={todayOccs} icon="📝" danger={todayOccs > 0} />
          <StatCard label="Al límite" value={`${habitsUnderLimit}/${habits.length}`} icon="✅" success={habitsUnderLimit === habits.length} />
        </View>

        {/* Habits */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: "700" }}>
            Mis hábitos hoy
          </Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/habits")}>
            <Text style={{ color: COLORS.accent, fontSize: 13, fontWeight: "600" }}>
              + Añadir
            </Text>
          </TouchableOpacity>
        </View>

        {habits.length === 0 ? (
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 32,
              alignItems: "center",
              borderWidth: 1,
              borderColor: COLORS.border,
              borderStyle: "dashed",
            }}
          >
            <Text style={{ fontSize: 40, marginBottom: 12 }}>🌱</Text>
            <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 16, marginBottom: 6 }}>
              ¡Empieza ahora!
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, textAlign: "center" }}>
              Añade el primer hábito que quieres eliminar
            </Text>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {habits.map((habit) => {
              const count = habit.occurrences.length
              const isOver = count > habit.dailyLimit
              const pct = Math.min((count / Math.max(habit.dailyLimit, 1)) * 100, 100)
              const color = CATEGORY_COLORS[habit.category] || COLORS.textDim
              const icon = CATEGORY_ICONS[habit.category] || "⭕"

              return (
                <TouchableOpacity
                  key={habit.id}
                  onPress={() => router.push(`/habit/${habit.id}`)}
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 18,
                    padding: 16,
                    borderWidth: 1,
                    borderColor: COLORS.border,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 14,
                  }}
                >
                  <Text style={{ fontSize: 28 }}>{icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 15 }}>
                      {habit.name}
                    </Text>
                    <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }}>
                      {count} / {habit.dailyLimit} {habit.unit} hoy
                    </Text>
                    <View
                      style={{
                        height: 3,
                        backgroundColor: "rgba(255,255,255,0.1)",
                        borderRadius: 2,
                        marginTop: 8,
                      }}
                    >
                      <View
                        style={{
                          height: 3,
                          width: `${pct}%`,
                          backgroundColor: isOver ? COLORS.danger : color,
                          borderRadius: 2,
                        }}
                      />
                    </View>
                  </View>
                  <TouchableOpacity
                    onPress={() =>
                      setLogModal({
                        open: true,
                        habitId: habit.id,
                        habitName: habit.name,
                      })
                    }
                    style={{
                      backgroundColor: "rgba(239,68,68,0.2)",
                      borderRadius: 12,
                      width: 40,
                      height: 40,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: 1,
                      borderColor: "rgba(239,68,68,0.3)",
                    }}
                  >
                    <Text style={{ color: COLORS.danger, fontWeight: "700", fontSize: 12 }}>+1</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              )
            })}
          </View>
        )}

        {/* Recent */}
        {recentOccs.length > 0 && (
          <View style={{ marginTop: 28 }}>
            <Text style={{ color: COLORS.text, fontSize: 16, fontWeight: "700", marginBottom: 12 }}>
              Actividad reciente
            </Text>
            {recentOccs.map((occ) => (
              <View
                key={occ.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 10,
                  borderBottomWidth: 1,
                  borderBottomColor: COLORS.border,
                }}
              >
                <Text style={{ fontSize: 20 }}>
                  {CATEGORY_ICONS[occ.habit?.category] || "⭕"}
                </Text>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: COLORS.text, fontSize: 13, fontWeight: "500" }}>
                    {occ.habit?.name}
                  </Text>
                  {occ.note && (
                    <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 1 }}>
                      {occ.note}
                    </Text>
                  )}
                </View>
                <Text style={{ color: COLORS.textDim, fontSize: 11 }}>
                  {new Date(occ.loggedAt).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Quick Log Modal */}
      <Modal
        visible={logModal.open}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setLogModal({ open: false, habitId: "", habitName: "" })}
      >
        <View style={{ flex: 1, backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
          <View style={{ padding: 24 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <Text style={{ fontSize: 32 }}>😔</Text>
              <View>
                <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: 18 }}>
                  Lo hice de nuevo
                </Text>
                <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>{logModal.habitName}</Text>
              </View>
            </View>

            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 10 }}>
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
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Text>{EMOTION_ICONS[em]}</Text>
                  <Text style={{ color: logEmotion === em ? COLORS.accent : COLORS.textMuted, fontSize: 12 }}>
                    {EMOTION_LABELS[em].split("/")[0]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 10 }}>
              Intensidad (1-5)
            </Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <TouchableOpacity
                  key={i}
                  onPress={() => setLogIntensity(logIntensity === i ? 0 : i)}
                  style={{
                    flex: 1,
                    height: 40,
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

            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
              Nota (opcional)
            </Text>
            <TextInput
              value={logNote}
              onChangeText={setLogNote}
              placeholder="¿Qué estabas haciendo?"
              placeholderTextColor={COLORS.textDim}
              multiline
              numberOfLines={2}
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: 14,
                color: COLORS.text,
                fontSize: 14,
                borderWidth: 1,
                borderColor: COLORS.border,
                minHeight: 70,
                textAlignVertical: "top",
                marginBottom: 20,
              }}
            />

            <View style={{ flexDirection: "row", gap: 12 }}>
              <TouchableOpacity
                onPress={() => setLogModal({ open: false, habitId: "", habitName: "" })}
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
          </View>
        </View>
      </Modal>
    </View>
  )
}

function StatCard({
  label,
  value,
  icon,
  danger,
  success,
}: {
  label: string
  value: string | number
  icon: string
  danger?: boolean
  success?: boolean
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: danger
          ? "rgba(239,68,68,0.1)"
          : success
          ? "rgba(16,185,129,0.1)"
          : COLORS.surface,
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        borderColor: danger
          ? "rgba(239,68,68,0.2)"
          : success
          ? "rgba(16,185,129,0.2)"
          : COLORS.border,
      }}
    >
      <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ color: COLORS.text, fontSize: 20, fontWeight: "800" }}>{value}</Text>
      <Text style={{ color: COLORS.textDim, fontSize: 11, marginTop: 2 }}>{label}</Text>
    </View>
  )
}
