import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";

export default function OrdersScreen() {
  const colors = useColors();
  const router = useRouter();
  const { data: orders, isLoading } = trpc.orders.list.useQuery();
  const { data: user } = trpc.auth.me.useQuery();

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

  const getStatusLabel = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="text-3xl font-bold text-white">My Orders</Text>
              <Text className="text-white/80 mt-1">
                {orders?.length || 0} order{(orders?.length || 0) !== 1 ? "s" : ""}
              </Text>
            </View>
            {user && (
              <View className="bg-white/20 rounded-full px-3 py-1.5">
                <Text className="text-white font-semibold text-xs" numberOfLines={1}>
                  {user.email}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* Orders List */}
        <View className="px-6 py-8 gap-4 pb-12">
          {isLoading ? (
            <View className="h-64 items-center justify-center">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : !orders || orders.length === 0 ? (
            <View className="h-64 items-center justify-center gap-3">
              <Text className="text-4xl">📦</Text>
              <Text className="text-lg font-semibold text-foreground">No orders yet</Text>
              <Text className="text-sm text-muted text-center">
                Your orders will appear here once you make a purchase
              </Text>
            </View>
          ) : (
            <FlatList
              data={orders}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <TouchableOpacity
                  className="bg-surface rounded-xl p-4 border border-border gap-3 mb-4"
                  activeOpacity={0.8}
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-base font-bold text-foreground">
                        Order #{item.id}
                      </Text>
                      <Text className="text-sm text-muted mt-1">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <View
                      className="px-3 py-1 rounded-full"
                      style={{ backgroundColor: `${getStatusColor(item.status)}20` }}
                    >
                      <Text
                        className="text-xs font-semibold"
                        style={{ color: getStatusColor(item.status) }}
                      >
                        {getStatusLabel(item.status)}
                      </Text>
                    </View>
                  </View>

                  <View className="border-t border-border pt-3 gap-2">
                    <View className="flex-row justify-between items-center">
                      <Text className="text-sm text-muted">Total Amount</Text>
                      <Text className="text-lg font-bold text-primary">
                        ${Number(item.totalAmount).toFixed(2)}
                      </Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                      <Text className="text-sm text-muted">Payment Method</Text>
                      <Text className="text-sm font-semibold text-foreground">
                        {item.paymentMethod || "N/A"}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    className="bg-primary/10 px-4 py-2 rounded-lg mt-2"
                    activeOpacity={0.8}
                    onPress={() => router.push(`/order/${item.id}`)}
                  >
                    <Text className="text-primary font-semibold text-center text-sm">
                      View Details & Download
                    </Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
