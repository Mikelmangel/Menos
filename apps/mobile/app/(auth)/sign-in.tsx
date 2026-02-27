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

export default function SignInScreen() {
  const router = useRouter()
  const { signIn } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSignIn() {
    if (!email || !password) {
      Alert.alert("Error", "Por favor completa todos los campos")
      return
    }

    setLoading(true)
    const result = await signIn(email, password)
    setLoading(false)

    if (result.error) {
      Alert.alert("Error", result.error)
    } else {
      router.replace("/(tabs)")
    }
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
        {/* Logo */}
        <View style={{ alignItems: "center", marginBottom: 48 }}>
          <Text style={{ fontSize: 48, fontWeight: "800", color: COLORS.text, letterSpacing: -2 }}>
            <Text style={{ color: COLORS.accent }}>M</Text>enos
          </Text>
          <Text style={{ color: COLORS.textMuted, fontSize: 14, marginTop: 4 }}>
            Menos malos hábitos. Más tú.
          </Text>
        </View>

        {/* Card */}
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
            Iniciar sesión
          </Text>
          <Text style={{ color: COLORS.textMuted, fontSize: 14, marginBottom: 24 }}>
            Continúa tu progreso
          </Text>

          <View style={{ marginBottom: 16 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
              Email
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="tu@email.com"
              placeholderTextColor={COLORS.textDim}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: 16,
                color: COLORS.text,
                fontSize: 15,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            />
          </View>

          <View style={{ marginBottom: 24 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 13, fontWeight: "500", marginBottom: 8 }}>
              Contraseña
            </Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={COLORS.textDim}
              secureTextEntry
              autoComplete="password"
              style={{
                backgroundColor: "rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: 16,
                color: COLORS.text,
                fontSize: 15,
                borderWidth: 1,
                borderColor: COLORS.border,
              }}
            />
          </View>

          <TouchableOpacity
            onPress={handleSignIn}
            disabled={loading}
            style={{
              backgroundColor: COLORS.accent,
              borderRadius: 14,
              padding: 16,
              alignItems: "center",
              opacity: loading ? 0.7 : 1,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <Text style={{ color: "#0F172A", fontWeight: "700", fontSize: 15 }}>
                Iniciar sesión
              </Text>
            )}
          </TouchableOpacity>

          <View style={{ alignItems: "center", marginTop: 20 }}>
            <Text style={{ color: COLORS.textMuted, fontSize: 13 }}>
              ¿No tienes cuenta?{" "}
              <Link href="/(auth)/sign-up" asChild>
                <Text style={{ color: COLORS.accent, fontWeight: "600" }}>
                  Regístrate
                </Text>
              </Link>
            </Text>
          </View>

          <View style={{ alignItems: "center", marginTop: 12 }}>
            <Text style={{ color: COLORS.textDim, fontSize: 12 }}>
              Demo: demo@menos.app / password123
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
