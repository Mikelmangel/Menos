import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native"
import { useState } from "react"
import { useRouter, Link } from "expo-router"
import { useAuth } from "@/lib/auth-context"
import { COLORS } from "@/lib/colors"

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000"

export default function SignUpScreen() {
  const router = useRouter()
  const { signIn } = useAuth()
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [loading, setLoading] = useState(false)

  async function handleSignUp() {
    if (!form.name || !form.email || !form.password) {
      Alert.alert("Error", "Por favor completa todos los campos")
      return
    }

    if (form.password !== form.confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden")
      return
    }

    if (form.password.length < 8) {
      Alert.alert("Error", "La contraseña debe tener al menos 8 caracteres")
      return
    }

    setLoading(true)

    try {
      const res = await fetch(`${API_BASE_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        Alert.alert("Error", data.error || "Error al registrarse")
        setLoading(false)
        return
      }

      // Auto sign in
      const result = await signIn(form.email, form.password)
      setLoading(false)

      if (result.error) {
        Alert.alert("Cuenta creada", "Ahora inicia sesión")
        router.replace("/(auth)/sign-in")
      } else {
        router.replace("/(tabs)")
      }
    } catch {
      setLoading(false)
      Alert.alert("Error", "Error de conexión")
    }
  }

  const inputStyle = {
    backgroundColor: "rgba(255,255,255,0.05)" as const,
    borderRadius: 14,
    padding: 16,
    color: COLORS.text,
    fontSize: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1, backgroundColor: COLORS.bg }}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ alignItems: "center", marginBottom: 40 }}>
          <Text style={{ fontSize: 40, fontWeight: "800", color: COLORS.text, letterSpacing: -2 }}>
            <Text style={{ color: COLORS.accent }}>M</Text>enos
          </Text>
        </View>

        <View
          style={{
            backgroundColor: COLORS.surface,
            borderRadius: 24,
            padding: 24,
            borderWidth: 1,
            borderColor: COLORS.border,
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: "700", color: COLORS.text, marginBottom: 4 }}>
            Crear cuenta
          </Text>
          <Text style={{ color: COLORS.textMuted, fontSize: 14, marginBottom: 24 }}>
            Empieza tu viaje hacia mejores hábitos
          </Text>

          <View style={{ gap: 14 }}>
            <View>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
                Nombre
              </Text>
              <TextInput
                value={form.name}
                onChangeText={(v) => setForm({ ...form, name: v })}
                placeholder="Tu nombre"
                placeholderTextColor={COLORS.textDim}
                autoCapitalize="words"
                style={inputStyle}
              />
            </View>

            <View>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
                Email
              </Text>
              <TextInput
                value={form.email}
                onChangeText={(v) => setForm({ ...form, email: v })}
                placeholder="tu@email.com"
                placeholderTextColor={COLORS.textDim}
                keyboardType="email-address"
                autoCapitalize="none"
                style={inputStyle}
              />
            </View>

            <View>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
                Contraseña
              </Text>
              <TextInput
                value={form.password}
                onChangeText={(v) => setForm({ ...form, password: v })}
                placeholder="Mínimo 8 caracteres"
                placeholderTextColor={COLORS.textDim}
                secureTextEntry
                style={inputStyle}
              />
            </View>

            <View>
              <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
                Confirmar contraseña
              </Text>
              <TextInput
                value={form.confirmPassword}
                onChangeText={(v) => setForm({ ...form, confirmPassword: v })}
                placeholder="Repite tu contraseña"
                placeholderTextColor={COLORS.textDim}
                secureTextEntry
                style={inputStyle}
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSignUp}
            disabled={loading}
            style={{
              backgroundColor: COLORS.accent,
              borderRadius: 14,
              padding: 16,
              alignItems: "center",
              opacity: loading ? 0.7 : 1,
              marginTop: 20,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <Text style={{ color: "#0F172A", fontWeight: "700", fontSize: 15 }}>
                Crear cuenta gratis
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ alignItems: "center", marginTop: 20 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
              ¿Ya tienes cuenta?{" "}
              <Link href="/(auth)/sign-in" asChild>
                <Text style={{ color: COLORS.accent, fontWeight: "600" }}>
                  Inicia sesión
                </Text>
              </Link>
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
