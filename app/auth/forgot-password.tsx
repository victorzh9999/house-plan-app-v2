import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

type Step = "email" | "reset" | "done";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordTouched, setPasswordTouched] = useState<Record<string, boolean>>({});

  const forgotPasswordMutation = trpc.auth.forgotPassword.useMutation({
    onSuccess: () => {
      setStep("done");
    },
    onError: (error) => {
      const message = error.message || "Failed to reset password. Please try again.";
      if (Platform.OS === "web") {
        alert("❌ " + message);
      } else {
        Alert.alert("Error", message);
      }
    },
  });

  // ── Step 1: validate email ──
  const validateEmail = (val: string) => {
    if (!val.trim()) {
      setEmailError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setEmailError("Please enter a valid email address");
      return false;
    }
    setEmailError("");
    return true;
  };

  const handleEmailNext = () => {
    setEmailTouched(true);
    if (validateEmail(email)) setStep("reset");
  };

  // ── Step 2: validate passwords ──
  const validatePasswordField = (field: string, value: string, otherValue?: string) => {
    const errs = { ...passwordErrors };
    if (field === "newPassword") {
      if (!value) errs.newPassword = "New password is required";
      else if (value.length < 6) errs.newPassword = "Must be at least 6 characters";
      else delete errs.newPassword;
      // recheck confirm if already touched
      if (passwordTouched.confirmPassword) {
        const confirmVal = otherValue ?? confirmPassword;
        if (confirmVal && confirmVal !== value) errs.confirmPassword = "Passwords do not match";
        else delete errs.confirmPassword;
      }
    } else {
      const newVal = otherValue ?? newPassword;
      if (!value) errs.confirmPassword = "Please confirm your password";
      else if (value !== newVal) errs.confirmPassword = "Passwords do not match";
      else delete errs.confirmPassword;
    }
    setPasswordErrors(errs);
    return errs;
  };

  const handleReset = () => {
    const allTouched = { newPassword: true, confirmPassword: true };
    setPasswordTouched(allTouched);
    const errs: Record<string, string> = {};
    if (!newPassword) errs.newPassword = "New password is required";
    else if (newPassword.length < 6) errs.newPassword = "Must be at least 6 characters";
    if (!confirmPassword) errs.confirmPassword = "Please confirm your password";
    else if (confirmPassword !== newPassword) errs.confirmPassword = "Passwords do not match";
    setPasswordErrors(errs);
    if (Object.keys(errs).length > 0) return;

    forgotPasswordMutation.mutate({
      email: email.trim().toLowerCase(),
      newPassword,
    });
  };

  const fieldContainerStyle = (hasError: boolean) =>
    `bg-surface border rounded-lg px-4 flex-row items-center ${
      hasError ? "border-red-500 border-2" : "border-border"
    }`;

  return (
    <ScreenContainer className="p-0">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="bg-primary px-6 py-10">
          <TouchableOpacity onPress={() => router.back()} className="mb-4">
            <Text className="text-white text-base opacity-80">← Back</Text>
          </TouchableOpacity>
          <Text className="text-4xl font-bold text-white">Forgot Password</Text>
          <Text className="text-white/70 mt-2 text-base">Reset your account password</Text>
        </View>

        {/* Step indicators */}
        <View className="flex-row items-center px-6 py-4 gap-2">
          {(["email", "reset", "done"] as Step[]).map((s, i) => (
            <View key={s} className="flex-row items-center gap-2">
              <View
                className={`w-7 h-7 rounded-full items-center justify-center ${
                  step === s
                    ? "bg-primary"
                    : i < ["email", "reset", "done"].indexOf(step)
                    ? "bg-primary"
                    : "bg-border"
                }`}
              >
                <Text className="text-white text-xs font-bold">{i + 1}</Text>
              </View>
              {i < 2 && <View className="flex-1 h-0.5 bg-border" />}
            </View>
          ))}
        </View>

        <View className="px-6 pb-10 gap-6">

          {/* ── Step 1: Enter Email ── */}
          {step === "email" && (
            <>
              <View className="bg-blue-50 border border-blue-200 rounded-xl p-4 gap-1">
                <Text className="text-blue-800 font-semibold text-sm">How this works</Text>
                <Text className="text-blue-700 text-sm leading-relaxed">
                  Enter your registered email address to request password reset support.
                </Text>
              </View>

              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Registered Email <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className={`bg-surface border rounded-lg px-4 py-3 text-foreground text-base ${
                    emailTouched && emailError ? "border-red-500 border-2" : "border-border"
                  }`}
                  placeholder="your@email.com"
                  placeholderTextColor="#687076"
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    if (emailTouched) validateEmail(v);
                  }}
                  onBlur={() => {
                    setEmailTouched(true);
                    validateEmail(email);
                  }}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                />
                {emailTouched && emailError ? (
                  <Text className="text-red-500 text-sm">{emailError}</Text>
                ) : null}
              </View>

              <TouchableOpacity className="bg-primary py-4 rounded-lg" onPress={handleEmailNext}>
                <Text className="text-white font-bold text-center text-lg">Continue →</Text>
              </TouchableOpacity>

              <View className="flex-row items-center justify-center gap-2">
                <Text className="text-muted text-sm">Remembered your password?</Text>
                <TouchableOpacity onPress={() => router.push("/auth/signin")}>
                  <Text className="text-primary font-semibold text-sm">Sign In</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* ── Step 2: Set New Password ── */}
          {step === "reset" && (
            <>
              <View className="bg-surface border border-border rounded-xl p-4 flex-row items-center gap-3">
                <Text className="text-2xl">📧</Text>
                <View className="flex-1">
                  <Text className="text-xs text-muted">Resetting password for</Text>
                  <Text className="text-sm font-semibold text-foreground">{email}</Text>
                </View>
                <TouchableOpacity onPress={() => setStep("email")}>
                  <Text className="text-primary text-sm font-semibold">Change</Text>
                </TouchableOpacity>
              </View>

              {/* New Password */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  New Password <Text className="text-red-500">*</Text>
                </Text>
                <View className={fieldContainerStyle(!!(passwordTouched.newPassword && passwordErrors.newPassword))}>
                  <TextInput
                    className="flex-1 text-foreground text-base py-3"
                    placeholder="Min 6 characters"
                    placeholderTextColor="#687076"
                    secureTextEntry={!showNew}
                    value={newPassword}
                    onChangeText={(v) => {
                      setNewPassword(v);
                      if (passwordTouched.newPassword) validatePasswordField("newPassword", v);
                    }}
                    onBlur={() => {
                      setPasswordTouched((p) => ({ ...p, newPassword: true }));
                      validatePasswordField("newPassword", newPassword);
                    }}
                    autoComplete="new-password"
                  />
                  <TouchableOpacity onPress={() => setShowNew((p) => !p)} className="pl-3 py-3">
                    <Text className="text-muted text-sm">{showNew ? "Hide" : "Show"}</Text>
                  </TouchableOpacity>
                </View>
                {passwordTouched.newPassword && passwordErrors.newPassword ? (
                  <Text className="text-red-500 text-sm">{passwordErrors.newPassword}</Text>
                ) : null}
              </View>

              {/* Confirm Password */}
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  Confirm New Password <Text className="text-red-500">*</Text>
                </Text>
                <View className={fieldContainerStyle(!!(passwordTouched.confirmPassword && passwordErrors.confirmPassword))}>
                  <TextInput
                    className="flex-1 text-foreground text-base py-3"
                    placeholder="Re-enter new password"
                    placeholderTextColor="#687076"
                    secureTextEntry={!showConfirm}
                    value={confirmPassword}
                    onChangeText={(v) => {
                      setConfirmPassword(v);
                      if (passwordTouched.confirmPassword) validatePasswordField("confirmPassword", v);
                    }}
                    onBlur={() => {
                      setPasswordTouched((p) => ({ ...p, confirmPassword: true }));
                      validatePasswordField("confirmPassword", confirmPassword);
                    }}
                    autoComplete="new-password"
                  />
                  <TouchableOpacity onPress={() => setShowConfirm((p) => !p)} className="pl-3 py-3">
                    <Text className="text-muted text-sm">{showConfirm ? "Hide" : "Show"}</Text>
                  </TouchableOpacity>
                </View>
                {passwordTouched.confirmPassword && passwordErrors.confirmPassword ? (
                  <Text className="text-red-500 text-sm">{passwordErrors.confirmPassword}</Text>
                ) : null}
              </View>

              <TouchableOpacity
                className={`py-4 rounded-lg ${forgotPasswordMutation.isPending ? "bg-primary/60" : "bg-primary"}`}
                onPress={handleReset}
                disabled={forgotPasswordMutation.isPending}
              >
                {forgotPasswordMutation.isPending ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-bold text-center text-lg">Reset Password</Text>
                )}
              </TouchableOpacity>
            </>
          )}

          {/* ── Step 3: Done ── */}
          {step === "done" && (
            <View className="items-center gap-6 py-8">
              <View className="w-24 h-24 rounded-full bg-green-100 items-center justify-center">
                <Text className="text-5xl">✅</Text>
              </View>
              <View className="items-center gap-2">
                <Text className="text-2xl font-bold text-foreground text-center">Password Reset!</Text>
                <Text className="text-muted text-center text-base leading-relaxed">
                  Your password has been successfully updated. You can now sign in with your new password.
                </Text>
              </View>
              <TouchableOpacity
                className="bg-primary py-4 rounded-lg w-full"
                onPress={() => router.replace("/auth/signin")}
              >
                <Text className="text-white font-bold text-center text-lg">Sign In Now</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => router.replace("/(tabs)")}>
                <Text className="text-muted text-center text-sm">Back to Home</Text>
              </TouchableOpacity>
            </View>
          )}

        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
