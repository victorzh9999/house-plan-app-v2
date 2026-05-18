import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Alert, Platform, Linking } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";

export default function CheckoutScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: user } = trpc.auth.me.useQuery();
  const { data: cartItems, isLoading } = trpc.cart.list.useQuery();
  const { data: products } = trpc.products.list.useQuery();
  const [formData, setFormData] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    country: "",
  });

  const getProductName = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.name || `Product #${productId}`;
  };

  const getProductPrice = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.price || 299.99;
  };

  const initiatePaypalMutation = trpc.orders.initiatePaypalOrder.useMutation({
    onSuccess: ({ approvalUrl }) => {
      // Redirect user to PayPal for payment approval
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.location.href = approvalUrl;
      } else {
        Linking.openURL(approvalUrl);
      }
    },
    onError: (error) => {
      const msg = error.message ?? "Failed to initiate PayPal payment";
      if (Platform.OS === "web") {
        alert("❌ " + msg);
      } else {
        Alert.alert("Error", msg);
      }
    },
  });

  const totalPrice = cartItems?.reduce((sum, item) => {
    const price = getProductPrice(item.productId);
    return sum + price * item.quantity;
  }, 0) || 0;

  const handlePlaceOrder = () => {
    // Validate form
    if (!formData.fullName || !formData.email || !formData.phone || !formData.address || !formData.city) {
      if (Platform.OS === 'web') {
        alert("⚠️ Please fill in all required fields");
      } else {
        Alert.alert("Validation Error", "Please fill in all required fields");
      }
      return;
    }

    // Create shipping address string
    const shippingAddress = `${formData.fullName}\n${formData.address}\n${formData.city}${formData.state ? ', ' + formData.state : ''}${formData.zipCode ? ' ' + formData.zipCode : ''}\n${formData.country || 'USA'}\nPhone: ${formData.phone}\nEmail: ${formData.email}`;

    // Initiate PayPal payment
    initiatePaypalMutation.mutate({
      totalAmount: totalPrice.toFixed(2),
      shippingAddress,
    });
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-muted">Loading...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-4xl mb-4">🛒</Text>
          <Text className="text-2xl font-bold text-foreground mb-2">Cart is Empty</Text>
          <Text className="text-muted text-center mb-6">
            Add items to your cart before checking out
          </Text>
          <TouchableOpacity
            className="bg-primary px-6 py-3 rounded-lg"
            onPress={() => router.push("/(tabs)/browse")}
          >
            <Text className="text-white font-semibold">Continue Shopping</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 py-4 flex-row items-center gap-4 bg-primary">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-white/20"
          >
            <Text className="text-xl text-white">←</Text>
          </TouchableOpacity>
          <Text className="text-2xl font-bold text-white">Checkout</Text>
        </View>

        <View className="p-6 gap-6">
          {/* Order Summary */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Order Summary</Text>
            <View className="bg-surface rounded-lg border border-border p-4 gap-3">
              {cartItems.map((item) => (
                <View key={item.id} className="flex-row justify-between items-center">
                  <Text className="text-sm text-foreground">
                    {getProductName(item.productId)} × {item.quantity}
                  </Text>
                  <Text className="text-sm font-semibold text-foreground">
                    ${(getProductPrice(item.productId) * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
              <View className="border-t border-border pt-3 flex-row justify-between items-center">
                <Text className="text-lg font-bold text-foreground">Total</Text>
                <Text className="text-2xl font-bold text-primary">${totalPrice.toFixed(2)}</Text>
              </View>
            </View>
          </View>

          {/* Shipping Information */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Shipping Information</Text>
            
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Full Name <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholder="John Doe"
                value={formData.fullName}
                onChangeText={(text) => setFormData({ ...formData, fullName: text })}
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Email <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholder="john@example.com"
                value={formData.email}
                onChangeText={(text) => setFormData({ ...formData, email: text })}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Phone <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholder="+1 (555) 123-4567"
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                keyboardType="phone-pad"
              />
            </View>

            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Address <Text className="text-red-500">*</Text>
              </Text>
              <TextInput
                className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                placeholder="123 Main St, Apt 4"
                value={formData.address}
                onChangeText={(text) => setFormData({ ...formData, address: text })}
              />
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">
                  City <Text className="text-red-500">*</Text>
                </Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="New York"
                  value={formData.city}
                  onChangeText={(text) => setFormData({ ...formData, city: text })}
                />
              </View>
              
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">State</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="NY"
                  value={formData.state}
                  onChangeText={(text) => setFormData({ ...formData, state: text })}
                />
              </View>
            </View>

            <View className="flex-row gap-3">
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">ZIP Code</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="10001"
                  value={formData.zipCode}
                  onChangeText={(text) => setFormData({ ...formData, zipCode: text })}
                  keyboardType="number-pad"
                />
              </View>
              
              <View className="flex-1 gap-2">
                <Text className="text-sm font-semibold text-foreground">Country</Text>
                <TextInput
                  className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
                  placeholder="USA"
                  value={formData.country}
                  onChangeText={(text) => setFormData({ ...formData, country: text })}
                />
              </View>
            </View>
          </View>

          {/* PayPal Payment Button */}
          <View className="gap-3 pb-8">
            <TouchableOpacity
              className="rounded-lg overflow-hidden"
              style={{ backgroundColor: "#FFC439" }}
              onPress={handlePlaceOrder}
              disabled={initiatePaypalMutation.isPending}
            >
              {initiatePaypalMutation.isPending ? (
                <View className="px-6 py-4 items-center">
                  <ActivityIndicator color="#003087" />
                </View>
              ) : (
                <View className="px-6 py-4 items-center flex-row justify-center gap-2">
                  <Text style={{ color: "#003087", fontWeight: "800", fontSize: 18 }}>
                    Pay
                  </Text>
                  <Text style={{ color: "#009cde", fontWeight: "800", fontSize: 18 }}>
                    Pal
                  </Text>
                  <Text style={{ color: "#003087", fontWeight: "700", fontSize: 16 }}>
                    — ${totalPrice.toFixed(2)}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <Text className="text-xs text-muted text-center">
              You will be redirected to PayPal to complete your payment securely.
            </Text>
            
            <TouchableOpacity
              className="px-6 py-3"
              onPress={() => router.push("/(tabs)/cart")}
            >
              <Text className="text-muted font-semibold text-center">Back to Cart</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
