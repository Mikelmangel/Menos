import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { COLORS } from "@/lib/colors"

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

interface UserProfile {
  id: string
  name: string | null
  email: string
  createdAt: string
  _count: { habits: number; occurrences: number }
}

export default function ProfileTab() {
  const { user, token, signOut } = useAuth()
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [editName, setEditName] = useState("")
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    try {
      const res = await fetch(`${API_BASE}/api/user/profile`, {
        headers: {
          ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
        },
      })
      const data = await res.json()
      if (data.user) {
        setProfile(data.user)
        setEditName(data.user.name || "")
      }
    } catch { }
    setLoading(false)
  }

  async function handleSave() {
    setSaving(true)
    try {
      const res = await fetch(`${API_BASE}/api/user/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
        },
        body: JSON.stringify({ name: editName }),
      })
      if (res.ok) {
        Alert.alert("✅", "Perfil actualizado")
        fetchProfile()
        setEditing(false)
      }
    } catch { }
    setSaving(false)
  }

  async function handleSignOut() {
    Alert.alert("Cerrar sesión", "¿Estás seguro?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Cerrar sesión",
        style: "destructive",
        onPress: signOut,
      },
    ])
  }

  async function handleDeleteAccount() {
    Alert.alert(
      "Eliminar cuenta",
      "¿Estás seguro? Esta acción no se puede deshacer.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          style: "destructive",
          onPress: async () => {
            await fetch(`${API_BASE}/api/user/profile`, {
              method: "DELETE",
              headers: {
                ...(token ? { Cookie: `next-auth.session-token=${token}` } : {}),
              },
            })
            await signOut()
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

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.bg }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingTop: 60, paddingBottom: 100 }}
      >
        <Text style={{ color: COLORS.text, fontSize: 24, fontWeight: "800", marginBottom: 24 }}>
          Perfil
        </Text>

        {/* Avatar + info */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 20,
            padding: 20,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <View
              style={{
                width: 60,
                height: 60,
                backgroundColor: "rgba(245,158,11,0.2)",
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ color: COLORS.accent, fontWeight: "800", fontSize: 24 }}>
                {(profile?.name || user?.name || "U").charAt(0).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={{ color: COLORS.text, fontWeight: "700", fontSize: 18 }}>
                {profile?.name || user?.name || "Usuario"}
              </Text>
              <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
                {profile?.email || user?.email}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(245,158,11,0.1)",
                borderRadius: 14,
                padding: 14,
                alignItems: "center",
              }}
            >
              <Text style={{ color: COLORS.accent, fontWeight: "800", fontSize: 24 }}>
                {profile?._count?.habits || 0}
              </Text>
              <Text style={{ color: COLORS.textDim, fontSize: 12, marginTop: 2 }}>
                Hábitos activos
              </Text>
            </View>
            <View
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: 14,
                alignItems: "center",
              }}
            >
              <Text style={{ color: COLORS.text, fontWeight: "800", fontSize: 24 }}>
                {profile?._count?.occurrences || 0}
              </Text>
              <Text style={{ color: COLORS.textDim, fontSize: 12, marginTop: 2 }}>
                Registros totales
              </Text>
            </View>
          </View>
        </View>

        {/* Edit profile */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 20,
            padding: 20,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "600", marginBottom: 16 }}>
            EDITAR PERFIL
          </Text>

          <Text style={{ color: COLORS.textMuted, fontSize: 13, marginBottom: 8 }}>Nombre</Text>
          {editing ? (
            <View>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                style={{
                  backgroundColor: "rgba(255,255,255,0.05)",
                  borderRadius: 12,
                  padding: 14,
                  color: COLORS.text,
                  fontSize: 15,
                  borderWidth: 1,
                  borderColor: COLORS.border,
                  marginBottom: 12,
                }}
              />
              <View style={{ flexDirection: "row", gap: 10 }}>
                <TouchableOpacity
                  onPress={() => setEditing(false)}
                  style={{
                    flex: 1,
                    backgroundColor: "rgba(255,255,255,0.05)",
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                  }}
                >
                  <Text style={{ color: COLORS.textMuted }}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSave}
                  disabled={saving}
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.accent,
                    borderRadius: 12,
                    padding: 12,
                    alignItems: "center",
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving ? (
                    <ActivityIndicator color="#0F172A" size="small" />
                  ) : (
                    <Text style={{ color: "#0F172A", fontWeight: "700" }}>Guardar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              onPress={() => setEditing(true)}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "rgba(255,255,255,0.04)",
                borderRadius: 12,
                padding: 14,
              }}
            >
              <Text style={{ color: COLORS.text }}>{profile?.name || "—"}</Text>
              <Text style={{ color: COLORS.accent, fontSize: 13 }}>Editar</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Account actions */}
        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 20,
            padding: 20,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "600", marginBottom: 16 }}>
            CUENTA
          </Text>

          <TouchableOpacity
            onPress={handleSignOut}
            style={{
              paddingVertical: 14,
              borderBottomWidth: 1,
              borderBottomColor: COLORS.border,
            }}
          >
            <Text style={{ color: COLORS.textMuted, fontSize: 15 }}>Cerrar sesión</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleDeleteAccount}
            style={{ paddingVertical: 14, paddingTop: 16 }}
          >
            <Text style={{ color: "rgba(239,68,68,0.7)", fontSize: 15 }}>
              Eliminar cuenta
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={{ color: COLORS.textDim, fontSize: 12, textAlign: "center", marginTop: 24 }}>
          Menos v1.0.0 · Menos malos hábitos. Más tú.
        </Text>
      </ScrollView>
    </View>
  )
}
