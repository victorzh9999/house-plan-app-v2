import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Platform } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";

export default function SignupScreen() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const signupMutation = trpc.auth.signup.useMutation({
    onSuccess: async () => {
      // Show success message and redirect to sign in
      if (Platform.OS === 'web') {
        alert("✅ Account created successfully! Please sign in.");
      } else {
        Alert.alert("Success", "Account created successfully! Please sign in.");
      }
      
      // Redirect to sign in page
      router.replace("/auth/signin");
    },
    onError: (error) => {
      // Show error message
      const errorMessage = error.message || "Failed to create account. Please try again.";
      if (Platform.OS === 'web') {
        alert("❌ Error: " + errorMessage);
      } else {
        Alert.alert("Error", errorMessage);
      }
      
      // Highlight email field if it's a duplicate email error
      if (errorMessage.toLowerCase().includes("email")) {
        setErrors({ ...errors, email: errorMessage });
        setTouched({ ...touched, email: true });
      }
    },
  });

  const validateField = (field: string, value: string) => {
    const newErrors = { ...errors };

    switch (field) {
      case "name":
        if (!value.trim()) {
          newErrors.name = "Name is required";
        } else if (value.trim().length < 2) {
          newErrors.name = "Name must be at least 2 characters";
        } else {
          delete newErrors.name;
        }
        break;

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
        } else if (value.length < 6) {
          newErrors.password = "Password must be at least 6 characters";
        } else if (!/(?=.*[a-zA-Z])/.test(value)) {
          newErrors.password = "Password must contain at least one letter";
        } else {
          delete newErrors.password;
        }
        
        // Also validate confirm password if it's been touched
        if (touched.confirmPassword && formData.confirmPassword) {
          if (value !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
          } else {
            delete newErrors.confirmPassword;
          }
        }
        break;

      case "confirmPassword":
        if (!value) {
          newErrors.confirmPassword = "Please confirm your password";
        } else if (value !== formData.password) {
          newErrors.confirmPassword = "Passwords do not match";
        } else {
          delete newErrors.confirmPassword;
        }
        break;
    }

    setErrors(newErrors);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/(?=.*[a-zA-Z])/.test(formData.password)) {
      newErrors.password = "Password must contain at least one letter";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = () => {
    if (!validateForm()) {
      if (Platform.OS === 'web') {
        alert("⚠️ Please fix the errors before submitting");
      } else {
        Alert.alert("Validation Error", "Please fix the errors before submitting");
      }
      return;
    }

    signupMutation.mutate({
      name: formData.name.trim(),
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
          <Text className="text-4xl font-bold text-white">Create Account</Text>
          <Text className="text-lg text-white/80 mt-2">Join House Plans today</Text>
        </View>

        {/* Form */}
        <View className="px-6 py-8 gap-6 flex-1">
          {/* Name Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Full Name <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={getInputStyle('name')}
              placeholder="John Doe"
              value={formData.name}
              onChangeText={(text) => {
                setFormData({ ...formData, name: text });
                if (touched.name) {
                  validateField('name', text);
                }
              }}
              onBlur={() => {
                setTouched({ ...touched, name: true });
                validateField('name', formData.name);
              }}
              autoCapitalize="words"
            />
            {touched.name && errors.name ? (
              <View className="flex-row items-center gap-1">
                <Text className="text-sm text-red-500">❌ {errors.name}</Text>
              </View>
            ) : null}
          </View>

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
              placeholder="Min 6 characters"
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
              autoComplete="password-new"
            />
            {touched.password && errors.password ? (
              <View className="flex-row items-center gap-1">
                <Text className="text-sm text-red-500">❌ {errors.password}</Text>
              </View>
            ) : null}
            {!errors.password && formData.password.length > 0 && (
              <Text className="text-xs text-muted">
                ✓ At least 6 characters with letters
              </Text>
            )}
          </View>

          {/* Confirm Password Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">
              Confirm Password <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={getInputStyle('confirmPassword')}
              placeholder="Re-enter password"
              value={formData.confirmPassword}
              onChangeText={(text) => {
                setFormData({ ...formData, confirmPassword: text });
                if (touched.confirmPassword) {
                  validateField('confirmPassword', text);
                }
              }}
              onBlur={() => {
                setTouched({ ...touched, confirmPassword: true });
                validateField('confirmPassword', formData.confirmPassword);
              }}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password-new"
            />
            {touched.confirmPassword && errors.confirmPassword ? (
              <View className="flex-row items-center gap-1">
                <Text className="text-sm text-red-500">❌ {errors.confirmPassword}</Text>
              </View>
            ) : null}
            {!errors.confirmPassword && formData.confirmPassword && formData.password === formData.confirmPassword && (
              <Text className="text-xs text-green-600">✓ Passwords match</Text>
            )}
          </View>

          {/* Signup Button */}
          <TouchableOpacity
            className={`px-8 py-4 rounded-lg mt-4 ${
              signupMutation.isPending ? 'bg-primary/50' : 'bg-primary'
            }`}
            onPress={handleSignup}
            disabled={signupMutation.isPending}
          >
            {signupMutation.isPending ? (
              <View className="flex-row items-center justify-center gap-2">
                <ActivityIndicator color="white" />
                <Text className="text-white font-bold text-center text-lg">Creating Account...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-center text-lg">Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Sign In Link */}
          <View className="flex-row items-center justify-center gap-2 mt-4">
            <Text className="text-muted">Already have an account?</Text>
            <TouchableOpacity onPress={() => router.push("/auth/signin")}>
              <Text className="text-primary font-semibold">Sign In</Text>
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
