import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function SigninScreen() {
  const router = useRouter();
  const utils = trpc.useUtils();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const signinMutation = trpc.auth.signin.useMutation({
    onSuccess: async () => {
      await utils.auth.me.invalidate();
      // Show success message
      if (Platform.OS === 'web') {
        alert("✅ Signed in successfully!");
      } else {
        Alert.alert("Success", "Signed in successfully!");
      }
      
      // Redirect to home (the cookie is set, so auth will work on reload)
      router.replace("/(tabs)");
    },
    onError: (error) => {
      const errorMessage = error.message || "Failed to sign in. Please try again.";
      if (Platform.OS === 'web') {
        alert("❌ Error: " + errorMessage);
      } else {
        Alert.alert("Error", errorMessage);
      }
    },
  });

  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };

    switch (field) {
      case "email":
        if (!value.trim()) {
          newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          newErrors.email = "Please enter a valid email address";
        } else {
          delete newErrors.email;
        }
        break;

      case "password":
        if (!value) {
          newErrors.password = "Password is required";
        } else {
          delete newErrors.password;
        }
        break;
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setErrors(newErrors);
    setTouched({
      email: true,
      password: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  const handleSignin = () => {
    if (!validateForm()) {
      if (Platform.OS === 'web') {
        alert("⚠️ Please fix the errors before submitting");
      } else {
        Alert.alert("Validation Error", "Please fix the errors before submitting");
      }
      return;
    }

    signinMutation.mutate({
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    });
  };

  const getInputStyle = (fieldName: string) => {
    const hasError = touched[fieldName] && errors[fieldName];
    return `bg-surface border rounded-lg px-4 py-3 text-foreground ${
      hasError ? 'border-red-500 border-2' : 'border-border'
    }`;
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-12">
          <Text className="text-4xl font-bold text-white">Welcome Back</Text>
          <Text className="text-lg text-white/80 mt-2">Sign in to continue</Text>
        </View>

        {/* Form */}
        <View className="px-6 py-8 gap-6 flex-1">
          {/* Email Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Email <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={getInputStyle('email')}
              placeholder="john@example.com"
              value={formData.email}
              onChangeText={(text) => {
                setFormData({ ...formData, email: text });
                if (touched.email) {
                  validateField('email', text);
                }
              }}
              onBlur={() => {
                setTouched({ ...touched, email: true });
                validateField('email', formData.email);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
            {touched.email && errors.email ? (
              <View className="flex-row items-center gap-1">
                <Text className="text-sm text-red-500">❌ {errors.email}</Text>
              </View>
            ) : null}
          </View>

          {/* Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Password <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={getInputStyle('password')}
              placeholder="Enter your password"
              value={formData.password}
              onChangeText={(text) => {
                setFormData({ ...formData, password: text });
                if (touched.password) {
                  validateField('password', text);
                }
              }}
              onBlur={() => {
                setTouched({ ...touched, password: true });
                validateField('password', formData.password);
              }}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
            />
            {touched.password && errors.password ? (
              <View className="flex-row items-center gap-1">
                <Text className="text-sm text-red-500">❌ {errors.password}</Text>
              </View>
            ) : null}
          </View>

          {/* Sign In Button */}
          <TouchableOpacity
            className={`px-8 py-4 rounded-lg mt-4 ${
              signinMutation.isPending ? 'bg-primary/50' : 'bg-primary'
            }`}
            onPress={handleSignin}
            disabled={signinMutation.isPending}
          >
            {signinMutation.isPending ? (
              <View className="flex-row items-center justify-center gap-2">
                <ActivityIndicator color="white" />
                <Text className="text-white font-bold text-center text-lg">Signing In...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-center text-lg">Sign In</Text>
            )}
          </TouchableOpacity>

          {/* Forgot Password Link */}
          <View className="flex-row items-center justify-center gap-2">
            <Text className="text-muted text-sm">Forgot your password?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/forgot-password")}>
              <Text className="text-primary font-semibold text-sm">Reset it</Text>
            </TouchableOpacity>
          </View>

          {/* Sign Up Link */}
          <View className="flex-row items-center justify-center gap-2 mt-4">
            <Text className="text-muted">Need an account?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/signup")}>
              <Text className="text-primary font-semibold">Create Account</Text>
            </TouchableOpacity>
          </View>

          {/* Footer Navigation */}
          <View className="mt-8 pt-6 border-t border-border">
            <TouchableOpacity onPress={() => router.push("/(tabs)")}>
              <Text className="text-primary font-semibold text-center">← Back to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
