import { Redirect } from "expo-router"
import { useAuth } from "@/lib/auth-context"
import { View, ActivityIndicator } from "react-native"
import { COLORS } from "@/lib/colors"

export default function Index() {
  const { user, isLoading } = useAuth()

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: COLORS.bg, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={COLORS.accent} size="large" />
      </View>
    )
  }

  if (user) {
    return <Redirect href="/(tabs)" />
  }

  return <Redirect href="/(auth)/sign-in" />
}
