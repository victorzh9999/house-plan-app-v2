import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isAuthenticated, loading, logout } = useAuth();

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <ScreenContainer className="p-0">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="bg-primary px-6 py-6">
            <Text className="text-3xl font-bold text-white">Profile</Text>
          </View>

          {/* Login Prompt */}
          <View className="px-6 py-12 items-center gap-6 flex-1 justify-center">
            <Text className="text-5xl">👤</Text>
            <Text className="text-2xl font-bold text-foreground text-center">Sign In Required</Text>
            <Text className="text-base text-muted text-center">
              Please sign in to access your profile and manage your orders
            </Text>
            <TouchableOpacity
              className="bg-primary px-8 py-4 rounded-lg w-full"
              onPress={() => router.push("/auth/signin")}
            >
              <Text className="text-white font-bold text-center text-lg">Sign In</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="border border-primary px-8 py-4 rounded-lg w-full"
              onPress={() => router.push("/auth/signup")}
            >
              <Text className="text-primary font-bold text-center text-lg">Create Account</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="py-2"
              onPress={() => router.push("/auth/forgot-password")}
            >
              <Text className="text-muted text-center text-sm">
                Forgot your password?{" "}
                <Text className="text-primary font-semibold">Reset it</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      {/* Fixed Header */}
      <View className="bg-primary px-4 py-4">
        <Text className="text-2xl font-bold text-white">Profile</Text>
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* User Info */}
        <View className="px-4 py-6 gap-4">
          {/* Profile Card */}
          <View className="bg-surface rounded-xl p-4 border border-border gap-3">
            <View className="items-center gap-3">
              <View className="w-20 h-20 rounded-full bg-primary/20 items-center justify-center">
                <Text className="text-4xl">👤</Text>
              </View>
              <View className="items-center gap-1">
                <Text className="text-2xl font-bold text-foreground">
                  {user.name || "User"}
                </Text>
                <Text className="text-sm text-muted">{user.email || "No email"}</Text>
              </View>
            </View>

            <View className="border-t border-border pt-4 gap-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">User ID</Text>
                <Text className="text-sm font-semibold text-foreground">{user.id}</Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Account Type</Text>
                <Text className="text-sm font-semibold text-foreground capitalize">
                  {user.role === "admin" ? "Admin" : "Premium"}
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Login Method</Text>
                <Text className="text-sm font-semibold text-foreground capitalize">
                  {user.loginMethod || "Email"}
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Account Status</Text>
                <Text className="text-sm font-semibold text-green-600 capitalize">
                  {user.status || "Active"}
                </Text>
              </View>
              <View className="flex-row justify-between items-center">
                <Text className="text-sm text-muted">Member Since</Text>
                <Text className="text-sm font-semibold text-foreground">
                  {new Date(user.lastSignedIn).toLocaleDateString()}
                </Text>
              </View>
            </View>
          </View>

          {/* Settings Section */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Settings</Text>
            
            <TouchableOpacity
              className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
              activeOpacity={0.8}
            >
              <View className="flex-row items-center gap-3">
                <Text className="text-2xl">🔔</Text>
                <Text className="text-base font-semibold text-foreground">Notifications</Text>
              </View>
              <Text className="text-xl text-muted">→</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
              activeOpacity={0.8}
            >
              <View className="flex-row items-center gap-3">
                <Text className="text-2xl">🔐</Text>
                <Text className="text-base font-semibold text-foreground">Privacy & Security</Text>
              </View>
              <Text className="text-xl text-muted">→</Text>
            </TouchableOpacity>

            {user.loginMethod !== "oauth" && (
              <>
                <TouchableOpacity
                  className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
                  activeOpacity={0.8}
                  onPress={() => router.push("/auth/change-password")}
                >
                  <View className="flex-row items-center gap-3">
                    <Text className="text-2xl">🔑</Text>
                    <Text className="text-base font-semibold text-foreground">Change Password</Text>
                  </View>
                  <Text className="text-xl text-muted">→</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
                  activeOpacity={0.8}
                  onPress={() => router.push("/auth/forgot-password")}
                >
                  <View className="flex-row items-center gap-3">
                    <Text className="text-2xl">❓</Text>
                    <Text className="text-base font-semibold text-foreground">Forgot Password</Text>
                  </View>
                  <Text className="text-xl text-muted">→</Text>
                </TouchableOpacity>
              </>
            )}

            <TouchableOpacity
              className="bg-surface rounded-xl p-4 border border-border flex-row items-center justify-between"
              activeOpacity={0.8}
            >
              <View className="flex-row items-center gap-3">
                <Text className="text-2xl">ℹ️</Text>
                <Text className="text-base font-semibold text-foreground">About</Text>
              </View>
              <Text className="text-xl text-muted">→</Text>
            </TouchableOpacity>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            className="bg-error/10 px-6 py-4 rounded-lg mt-4 mb-8"
            onPress={logout}
          >
            <Text className="text-error font-bold text-center text-lg">Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
