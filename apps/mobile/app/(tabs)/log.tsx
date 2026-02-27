import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from "react-native"
import { useState, useEffect, useCallback } from "react"
import { useAuth } from "@/lib/auth-context"
import { COLORS, CATEGORY_ICONS, EMOTION_ICONS } from "@/lib/colors"
import { EMOTION_LABELS } from "@repo/types"

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

interface Occurrence {
  id: string
  loggedAt: string
  note: string | null
  triggerEmotion: string | null
  intensity: number | null
  habit: { name: string; category: string }
}

function formatTime(dateStr: string) {
  return new Date(dateStr).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === today.toDateString()) return "Hoy"
  if (date.toDateString() === yesterday.toDateString()) return "Ayer"
  return date.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "short" })
}

export default function LogTab() {
  const { token } = useAuth()
  const [occurrences, setOccurrences] = useState<Occurrence[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  async function fetchOccs() {
    try {
      const res = await fetch(`${API_BASE}/api/occurrences?limit=100`, {
        headers: {
          ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
        },
      })
      const data = await res.json()
      if (data.occurrences) setOccurrences(data.occurrences)
    } catch { }
    setLoading(false)
    setRefreshing(false)
  }

  useEffect(() => {
    fetchOccs()
  }, [])

  async function handleDelete(id: string) {
    Alert.alert(
      "Eliminar registro",
      "¿Deshacer este registro?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await fetch(`${API_BASE}/api/occurrences/${id}`, {
              method: "DELETE",
              headers: {
                ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
              },
            })
            setOccurrences((prev) => prev.filter((o) => o.id !== id))
          },
        },
      ]
    )
  }

  // Group by date
  const grouped: Record<string, Occurrence[]> = {}
  for (const occ of occurrences) {
    const key = new Date(occ.loggedAt).toDateString()
    if (!grouped[key]) grouped[key] = []
    grouped[key]!.push(occ)
  }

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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchOccs() }} tintColor={COLORS.accent} />}
      >
        <Text style={{ color: COLORS.text, fontSize: 24, fontWeight: "800", marginBottom: 6 }}>
          Historial
        </Text>
        <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 24 }}>
          {occurrences.length} registros en total
        </Text>

        {occurrences.length === 0 ? (
          <View style={{ alignItems: "center", paddingTop: 60 }}>
            <Text style={{ fontSize: 48, marginBottom: 16 }}>📭</Text>
            <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 16 }}>
              Sin registros aún
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, textAlign: "center", marginTop: 8 }}>
              Cuando registres una ocurrencia, aparecerá aquí
            </Text>
          </View>
        ) : (
          Object.entries(grouped).map(([dateKey, dayOccs]) => (
            <View key={dateKey} style={{ marginBottom: 24 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10 }}>
                <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "600", textTransform: "capitalize" }}>
                  {formatDate(dayOccs[0]!.loggedAt)}
                </Text>
                <View style={{
                  backgroundColor: "rgba(255,255,255,0.08)",
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                  borderRadius: 8,
                }}>
                  <Text style={{ color: COLORS.textDim, fontSize: 11 }}>
                    {dayOccs.length} registro{dayOccs.length !== 1 ? "s" : ""}
                  </Text>
                </View>
              </View>

              <View style={{ gap: 8 }}>
                {dayOccs.map((occ) => (
                  <View
                    key={occ.id}
                    style={{
                      backgroundColor: COLORS.surface,
                      borderRadius: 14,
                      padding: 14,
                      borderWidth: 1,
                      borderColor: COLORS.border,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>
                      {CATEGORY_ICONS[occ.habit?.category] || "⭕"}
                    </Text>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 14 }}>
                        {occ.habit?.name}
                      </Text>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 3 }}>
                        {occ.triggerEmotion && (
                          <Text style={{ color: COLORS.textMuted, fontSize: 12 }}>
                            {EMOTION_ICONS[occ.triggerEmotion]} {EMOTION_LABELS[occ.triggerEmotion as keyof typeof EMOTION_LABELS]?.split("/")[0]}
                          </Text>
                        )}
                        {occ.intensity && (
                          <Text style={{ color: COLORS.textDim, fontSize: 11 }}>
                            {"●".repeat(occ.intensity)}
                          </Text>
                        )}
                      </View>
                      {occ.note && (
                        <Text style={{ color: COLORS.textDim, fontSize: 12, marginTop: 2 }}>
                          {occ.note}
                        </Text>
                      )}
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={{ color: COLORS.textDim, fontSize: 12 }}>
                        {formatTime(occ.loggedAt)}
                      </Text>
                      <TouchableOpacity
                        onPress={() => handleDelete(occ.id)}
                        style={{ marginTop: 8 }}
                      >
                        <Text style={{ color: "rgba(239,68,68,0.5)", fontSize: 16 }}>↩</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  )
}
