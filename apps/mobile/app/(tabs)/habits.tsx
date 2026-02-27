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
import { COLORS, CATEGORY_ICONS, CATEGORY_COLORS } from "@/lib/colors"
import { CATEGORIES, CATEGORY_LABELS, type Category } from "@repo/types"

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

interface Habit {
  id: string
  name: string
  description: string | null
  category: string
  unit: string
  dailyLimit: number
  isArchived: boolean
  _count: { occurrences: number }
}

const UNIT_SUGGESTIONS = ["veces", "cigarrillos", "copas", "horas", "vasos", "snacks"]

export default function HabitsTab() {
  const { token } = useAuth()
  const router = useRouter()

  const [habits, setHabits] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [createModal, setCreateModal] = useState(false)
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "OTHER" as Category,
    unit: "veces",
    dailyLimit: 1,
  })
  const [creating, setCreating] = useState(false)

  async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T | null> {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
        },
      })
      if (!res.ok) return null
      return res.json()
    } catch {
      return null
    }
  }

  const fetchHabits = useCallback(async () => {
    const res = await apiRequest<{ habits: Habit[] }>("/api/habits")
    if (res?.habits) setHabits(res.habits)
    setLoading(false)
    setRefreshing(false)
  }, [token])

  useEffect(() => {
    fetchHabits()
  }, [])

  async function handleCreate() {
    if (!form.name.trim()) {
      Alert.alert("Error", "El nombre es requerido")
      return
    }

    setCreating(true)
    const res = await apiRequest<{ habit: Habit }>("/api/habits", {
      method: "POST",
      body: JSON.stringify(form),
    })
    setCreating(false)

    if (res?.habit) {
      Alert.alert("✅ Creado", `"${form.name}" añadido`)
      setCreateModal(false)
      setForm({ name: "", description: "", category: "OTHER", unit: "veces", dailyLimit: 1 })
      fetchHabits()
    } else {
      Alert.alert("Error", "No se pudo crear el hábito")
    }
  }

  async function handleDelete(habit: Habit) {
    Alert.alert(
      "Eliminar hábito",
      `¿Eliminar "${habit.name}"? Se borrarán todos sus registros.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await apiRequest(`/api/habits/${habit.id}`, { method: "DELETE" })
            fetchHabits()
          },
        },
      ]
    )
  }

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    )
  }

  const activeHabits = habits.filter((h) => !h.isArchived)

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 100 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchHabits() }} tintColor={COLORS.accent} />}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <View>
            <Text style={{ color: COLORS.text, fontSize: 24, fontWeight: "800" }}>Mis Hábitos</Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, marginTop: 2 }}>
              {activeHabits.length} activo{activeHabits.length !== 1 ? "s" : ""}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setCreateModal(true)}
            style={{
              backgroundColor: COLORS.accent,
              borderRadius: 14,
              paddingHorizontal: 16,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: "#0F172A", fontWeight: "700", fontSize: 13 }}>+ Nuevo</Text>
          </TouchableOpacity>
        </View>

        {activeHabits.length === 0 ? (
          <View
            style={{
              backgroundColor: COLORS.surface,
              borderRadius: 20,
              padding: 40,
              alignItems: "center",
              borderWidth: 1,
              borderColor: COLORS.border,
            }}
          >
            <Text style={{ fontSize: 44, marginBottom: 12 }}>🌱</Text>
            <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 16 }}>
              Sin hábitos activos
            </Text>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, textAlign: "center", marginTop: 6, marginBottom: 20 }}>
              Añade tu primer mal hábito para empezar
            </Text>
            <TouchableOpacity
              onPress={() => setCreateModal(true)}
              style={{
                backgroundColor: COLORS.accent,
                borderRadius: 12,
                paddingHorizontal: 24,
                paddingVertical: 12,
              }}
            >
              <Text style={{ color: "#0F172A", fontWeight: "700" }}>Crear hábito</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 10 }}>
            {activeHabits.map((habit) => {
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
                  <View
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: `${color}20`,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ fontSize: 22 }}>{icon}</Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={{ color: COLORS.text, fontWeight: "600", fontSize: 15 }}>
                      {habit.name}
                    </Text>
                    <Text style={{ color: COLORS.textMuted, fontSize: 12, marginTop: 2 }}>
                      Máx. {habit.dailyLimit} {habit.unit}/día · {habit._count.occurrences} total
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDelete(habit)}
                    style={{ padding: 8 }}
                  >
                    <Text style={{ color: COLORS.danger, fontSize: 16 }}>✕</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              )
            })}
          </View>
        )}
      </ScrollView>

      {/* Create Modal */}
      <Modal
        visible={createModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setCreateModal(false)}
      >
        <View style={{ flex: 1, backgroundColor: COLORS.surface }}>
          <ScrollView contentContainerStyle={{ padding: 24 }} keyboardShouldPersistTaps="handled">
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <Text style={{ color: COLORS.text, fontSize: 20, fontWeight: "700" }}>
                Nuevo mal hábito
              </Text>
              <TouchableOpacity onPress={() => setCreateModal(false)}>
                <Text style={{ color: COLORS.textMuted, fontSize: 24 }}>✕</Text>
              </TouchableOpacity>
            </View>

            <FieldLabel>¿Qué hábito quieres eliminar?</FieldLabel>
            <TextInput
              value={form.name}
              onChangeText={(v) => setForm({ ...form, name: v })}
              placeholder="Ej: Fumar, azúcar, redes sociales..."
              placeholderTextColor={COLORS.textDim}
              style={inputStyle}
            />

            <FieldLabel>Categoría</FieldLabel>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {CATEGORIES.map((cat) => {
                const isSelected = form.category === cat
                const color = CATEGORY_COLORS[cat] || COLORS.textDim
                return (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setForm({ ...form, category: cat })}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 10,
                      borderWidth: 1,
                      borderColor: isSelected ? color : COLORS.border,
                      backgroundColor: isSelected ? `${color}20` : "rgba(255,255,255,0.03)",
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Text>{CATEGORY_ICONS[cat]}</Text>
                    <Text style={{ color: isSelected ? color : COLORS.textMuted, fontSize: 12 }}>
                      {CATEGORY_LABELS[cat]}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </View>

            <View style={{ flexDirection: "row", gap: 12, marginBottom: 20 }}>
              <View style={{ flex: 1 }}>
                <FieldLabel>Unidad</FieldLabel>
                <TextInput
                  value={form.unit}
                  onChangeText={(v) => setForm({ ...form, unit: v })}
                  placeholder="veces, cigarrillos..."
                  placeholderTextColor={COLORS.textDim}
                  style={inputStyle}
                />
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 8 }}>
                  {UNIT_SUGGESTIONS.slice(0, 3).map((u) => (
                    <TouchableOpacity
                      key={u}
                      onPress={() => setForm({ ...form, unit: u })}
                      style={{
                        paddingHorizontal: 10,
                        paddingVertical: 4,
                        borderRadius: 8,
                        backgroundColor: form.unit === u ? "rgba(245,158,11,0.2)" : "rgba(255,255,255,0.05)",
                        borderWidth: 1,
                        borderColor: form.unit === u ? COLORS.accent : COLORS.border,
                      }}
                    >
                      <Text style={{ color: form.unit === u ? COLORS.accent : COLORS.textMuted, fontSize: 11 }}>
                        {u}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <FieldLabel>Límite diario</FieldLabel>
                <TextInput
                  value={String(form.dailyLimit)}
                  onChangeText={(v) => setForm({ ...form, dailyLimit: parseInt(v) || 0 })}
                  keyboardType="numeric"
                  style={inputStyle}
                />
                <Text style={{ color: COLORS.textDim, fontSize: 11, marginTop: 8 }}>
                  {form.dailyLimit === 0 ? "Cero tolerancia" : `Máx. ${form.dailyLimit}/día`}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
              <TouchableOpacity
                onPress={() => setCreateModal(false)}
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
                onPress={handleCreate}
                disabled={creating}
                style={{
                  flex: 1,
                  backgroundColor: COLORS.accent,
                  borderRadius: 14,
                  padding: 16,
                  alignItems: "center",
                  opacity: creating ? 0.7 : 1,
                }}
              >
                {creating ? (
                  <ActivityIndicator color="#0F172A" />
                ) : (
                  <Text style={{ color: "#0F172A", fontWeight: "700" }}>Crear hábito</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
      {children}
    </Text>
  )
}

const inputStyle = {
  backgroundColor: "rgba(255,255,255,0.05)" as const,
  borderRadius: 14,
  padding: 14,
  color: "#F8FAFC" as const,
  fontSize: 15,
  borderWidth: 1,
  borderColor: "rgba(255,255,255,0.08)" as const,
  marginBottom: 16,
}
