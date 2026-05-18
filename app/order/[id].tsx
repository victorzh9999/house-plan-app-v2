import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colors = useColors();

  const orderId = typeof id === "string" ? parseInt(id) : Array.isArray(id) ? parseInt(id[0]) : 0;

  const { data: orderDetail, isLoading } = trpc.orders.detail.useQuery(
    { id: orderId },
    { enabled: orderId > 0 }
  );

  const { data: products } = trpc.products.list.useQuery();

  const getProductName = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.name || `Product #${productId}`;
  };

  const handleDownload = async () => {
    if (!orderDetail?.items || orderDetail.items.length === 0) {
      if (Platform.OS === 'web') {
        alert("No items to download");
      } else {
        Alert.alert("Error", "No items to download");
      }
      return;
    }

    const productNames = orderDetail.items.map((item: any) => getProductName(item.productId));
    
    if (Platform.OS === 'web') {
      alert(`Download feature: Files for the following products will be downloaded:\n\n${productNames.join("\n")}\n\nThis is a demo - actual file download would be implemented here.`);
    } else {
      Alert.alert(
        "Download Files",
        `Files for the following products will be downloaded:\n\n${productNames.join("\n")}\n\nThis is a demo - actual file download would be implemented here.`,
        [{ text: "OK" }]
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "#10B981";
      case "pending":
        return "#F59E0B";
      case "failed":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-muted">Loading order details...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!orderDetail) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-2xl font-bold text-foreground mb-2">Order Not Found</Text>
          <Text className="text-muted text-center mb-6">
            The order could not be found.
          </Text>
          <TouchableOpacity
            className="bg-primary px-6 py-3 rounded-lg"
            onPress={() => router.back()}
          >
            <Text className="text-white font-semibold">Go Back</Text>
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
          <Text className="text-2xl font-bold text-white">Order Details</Text>
        </View>

        <View className="p-6 gap-6">
          {/* Order Info Card */}
          <View className="bg-surface rounded-xl p-6 border border-border gap-4">
            <View className="flex-row justify-between items-start">
              <View>
                <Text className="text-2xl font-bold text-foreground">Order #{orderDetail.id}</Text>
                <Text className="text-sm text-muted mt-1">
                  {new Date(orderDetail.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </Text>
              </View>
              <View
                className="px-3 py-1.5 rounded-full"
                style={{ backgroundColor: `${getStatusColor(orderDetail.status)}20` }}
              >
                <Text
                  className="text-xs font-semibold capitalize"
                  style={{ color: getStatusColor(orderDetail.status) }}
                >
                  {orderDetail.status}
                </Text>
              </View>
            </View>

            <View className="border-t border-border pt-4 gap-3">
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Payment Method</Text>
                <Text className="text-sm font-semibold text-foreground capitalize">
                  {orderDetail.paymentMethod || "N/A"}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-sm text-muted">Total Amount</Text>
                <Text className="text-2xl font-bold text-primary">
                  ${Number(orderDetail.totalAmount).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          {/* Order Items */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Order Items</Text>
            <View className="bg-surface rounded-xl border border-border overflow-hidden">
              {orderDetail.items?.map((item: any, index: number) => (
                <View
                  key={item.id}
                  className={`p-4 flex-row justify-between items-center ${
                    index !== orderDetail.items.length - 1 ? 'border-b border-border' : ''
                  }`}
                >
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">
                      {getProductName(item.productId)}
                    </Text>
                    <Text className="text-sm text-muted mt-1">
                      Quantity: {item.quantity}
                    </Text>
                  </View>
                  <Text className="text-lg font-bold text-foreground">
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* Shipping Address */}
          <View className="gap-3">
            <Text className="text-xl font-bold text-foreground">Shipping Address</Text>
            <View className="bg-surface rounded-xl p-4 border border-border">
              <Text className="text-sm text-foreground leading-6 whitespace-pre-line">
                {orderDetail.shippingAddress}
              </Text>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="gap-3 pb-8">
            <TouchableOpacity
              className="bg-primary px-6 py-4 rounded-lg"
              onPress={handleDownload}
            >
              <Text className="text-white font-bold text-center text-lg">
                Download Files
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              className="border border-border px-6 py-3 rounded-lg"
              onPress={() => router.back()}
            >
              <Text className="text-foreground font-semibold text-center">Back to Orders</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
