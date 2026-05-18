import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";

export default function ChangePasswordScreen() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const changePasswordMutation = trpc.auth.changePassword.useMutation({
    onSuccess: () => {
      if (Platform.OS === "web") {
        alert("✅ Password changed successfully!");
      } else {
        Alert.alert("Success", "Password changed successfully!");
      }
      router.back();
    },
    onError: (error) => {
      const message = error.message || "Failed to change password. Please try again.";
      if (Platform.OS === "web") {
        alert("❌ Error: " + message);
      } else {
        Alert.alert("Error", message);
      }
    },
  });

  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };

    switch (field) {
      case "currentPassword":
        if (!value) newErrors.currentPassword = "Current password is required";
        else delete newErrors.currentPassword;
        break;
      case "newPassword":
        if (!value) newErrors.newPassword = "New password is required";
        else if (value.length < 6) newErrors.newPassword = "Must be at least 6 characters";
        else delete newErrors.newPassword;
        // Re-validate confirm if already touched
        if (touched.confirmPassword) {
          if (formData.confirmPassword && formData.confirmPassword !== value) {
            newErrors.confirmPassword = "Passwords do not match";
          } else {
            delete newErrors.confirmPassword;
          }
        }
        break;
      case "confirmPassword":
        if (!value) newErrors.confirmPassword = "Please confirm your new password";
        else if (value !== formData.newPassword) newErrors.confirmPassword = "Passwords do not match";
        else delete newErrors.confirmPassword;
        break;
    }

    setErrors(newErrors);
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (touched[field]) validateField(field, value);
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    validateField(field, formData[field as keyof typeof formData]);
  };

  const validateAll = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) newErrors.currentPassword = "Current password is required";
    if (!formData.newPassword) newErrors.newPassword = "New password is required";
    else if (formData.newPassword.length < 6) newErrors.newPassword = "Must be at least 6 characters";
    if (!formData.confirmPassword) newErrors.confirmPassword = "Please confirm your new password";
    else if (formData.confirmPassword !== formData.newPassword) newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    setTouched({ currentPassword: true, newPassword: true, confirmPassword: true });
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateAll()) return;

    changePasswordMutation.mutate({
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword,
    });
  };

  const getInputStyle = (fieldName: string) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return `flex-1 text-foreground text-base py-3 ${hasError ? "" : ""}`;
  };

  const getContainerStyle = (fieldName: string) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return `bg-surface border rounded-lg px-4 flex-row items-center ${
      hasError ? "border-red-500 border-2" : "border-border"
    }`;
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" />
      </ScreenContainer>
    );
  }

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="p-6 items-center justify-center gap-4">
        <Text className="text-2xl font-bold text-foreground text-center">Sign In Required</Text>
        <Text className="text-muted text-center">You must be signed in to change your password.</Text>
        <TouchableOpacity className="bg-primary px-8 py-4 rounded-lg" onPress={() => router.replace("/auth/signin")}>
          <Text className="text-white font-bold text-center">Sign In</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View className="bg-primary px-6 py-10">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Text className="text-white text-base opacity-80">← Back</Text>
          </TouchableOpacity>
          <Text className="text-4xl font-bold text-white">Change Password</Text>
          <Text className="text-white/70 mt-2 text-base">Update your account password</Text>
        </View>

        <View className="px-6 py-8 gap-6">
          {/* Current Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Current Password</Text>
            <View className={getContainerStyle("currentPassword")}>
              <TextInput
                className={getInputStyle("currentPassword")}
                placeholder="Enter current password"
                placeholderTextColor="#687076"
                secureTextEntry={!showCurrent}
                value={formData.currentPassword}
                onChangeText={(v) => handleChange("currentPassword", v)}
                onBlur={() => handleBlur("currentPassword")}
                autoComplete="current-password"
              />
              <TouchableOpacity onPress={() => setShowCurrent((p) => !p)} className="pl-3 py-3">
                <Text className="text-muted text-sm">{showCurrent ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
            {touched.currentPassword && errors.currentPassword ? (
              <Text className="text-red-500 text-sm">{errors.currentPassword}</Text>
            ) : null}
          </View>

          {/* New Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">New Password</Text>
            <View className={getContainerStyle("newPassword")}>
              <TextInput
                className={getInputStyle("newPassword")}
                placeholder="Enter new password (min 6 characters)"
                placeholderTextColor="#687076"
                secureTextEntry={!showNew}
                value={formData.newPassword}
                onChangeText={(v) => handleChange("newPassword", v)}
                onBlur={() => handleBlur("newPassword")}
                autoComplete="new-password"
              />
              <TouchableOpacity onPress={() => setShowNew((p) => !p)} className="pl-3 py-3">
                <Text className="text-muted text-sm">{showNew ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
            {touched.newPassword && errors.newPassword ? (
              <Text className="text-red-500 text-sm">{errors.newPassword}</Text>
            ) : null}
          </View>

          {/* Confirm New Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Confirm New Password</Text>
            <View className={getContainerStyle("confirmPassword")}>
              <TextInput
                className={getInputStyle("confirmPassword")}
                placeholder="Re-enter new password"
                placeholderTextColor="#687076"
                secureTextEntry={!showConfirm}
                value={formData.confirmPassword}
                onChangeText={(v) => handleChange("confirmPassword", v)}
                onBlur={() => handleBlur("confirmPassword")}
                autoComplete="new-password"
              />
              <TouchableOpacity onPress={() => setShowConfirm((p) => !p)} className="pl-3 py-3">
                <Text className="text-muted text-sm">{showConfirm ? "Hide" : "Show"}</Text>
              </TouchableOpacity>
            </View>
            {touched.confirmPassword && errors.confirmPassword ? (
              <Text className="text-red-500 text-sm">{errors.confirmPassword}</Text>
            ) : null}
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            className={`py-4 rounded-lg mt-2 ${changePasswordMutation.isPending ? "bg-primary/60" : "bg-primary"}`}
            onPress={handleSubmit}
            disabled={changePasswordMutation.isPending}
          >
            {changePasswordMutation.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-center text-lg">Update Password</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.back()} className="py-3">
            <Text className="text-muted text-center text-base">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
