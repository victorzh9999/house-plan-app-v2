import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, FlatList } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";

export default function CartScreen() {
  const router = useRouter();
  const colors = useColors();
  const { data: cartItems, isLoading, refetch } = trpc.cart.list.useQuery();
  const removeFromCartMutation = trpc.cart.remove.useMutation({ onSuccess: () => refetch() });
  const clearCartMutation = trpc.cart.clear.useMutation({ onSuccess: () => refetch() });

  const { data: products } = trpc.products.list.useQuery();

  const getProductName = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.name || `Product #${productId}`;
  };

  const getProductPrice = (productId: number) => {
    const product = products?.find(p => p.id === productId);
    return product?.price || 299.99;
  };

  const totalPrice = cartItems?.reduce((sum, item) => {
    const price = getProductPrice(item.productId);
    return sum + price * item.quantity;
  }, 0) || 0;

  const handleRemoveItem = (id: number) => {
    removeFromCartMutation.mutate({ id });
  };

  const handleClearCart = () => {
    clearCartMutation.mutate();
  };

  const handleCheckout = () => {
    router.push("/checkout");
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-3xl font-bold text-white">Shopping Cart</Text>
          <Text className="text-white/80 mt-1">
            {cartItems?.length || 0} item{(cartItems?.length || 0) !== 1 ? "s" : ""}
          </Text>
        </View>

        {/* Cart Items */}
        <View className="px-6 py-8 gap-4 flex-1">
          {isLoading ? (
            <View className="h-64 items-center justify-center">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : !cartItems || cartItems.length === 0 ? (
            <View className="h-64 items-center justify-center gap-3">
              <Text className="text-4xl">🛒</Text>
              <Text className="text-lg font-semibold text-foreground">Your cart is empty</Text>
              <Text className="text-sm text-muted text-center">
                Browse our collection and add items to get started
              </Text>
              <TouchableOpacity
                className="bg-primary px-6 py-3 rounded-lg mt-4"
                onPress={() => router.push("/(tabs)/browse")}
              >
                <Text className="text-white font-semibold">Continue Shopping</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <>
              <FlatList
                data={cartItems}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                renderItem={({ item }) => (
                  <View className="bg-surface rounded-xl p-4 border border-border gap-3 mb-4">
                    <View className="flex-row justify-between items-start">
                      <View className="flex-1">
                        <Text className="text-base font-bold text-foreground">
                          {getProductName(item.productId)}
                        </Text>
                        <Text className="text-sm text-muted mt-1">
                          Quantity: {item.quantity}
                        </Text>
                        <Text className="text-base font-semibold text-primary mt-1">
                          ${(getProductPrice(item.productId) * item.quantity).toFixed(2)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => handleRemoveItem(item.id)}
                        className="px-3 py-1 rounded-lg bg-error/10"
                      >
                        <Text className="text-error font-semibold text-sm">Remove</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              />

              {/* Summary */}
              <View className="bg-surface rounded-xl p-6 border border-border gap-4 mt-4">
                <View className="flex-row justify-between items-center pb-4 border-b border-border">
                  <Text className="text-base text-muted">Subtotal</Text>
                  <Text className="text-base font-semibold text-foreground">
                    ${totalPrice.toFixed(2)}
                  </Text>
                </View>
                <View className="flex-row justify-between items-center pb-4 border-b border-border">
                  <Text className="text-base text-muted">Shipping</Text>
                  <Text className="text-base font-semibold text-foreground">Free</Text>
                </View>
                <View className="flex-row justify-between items-center">
                  <Text className="text-lg font-bold text-foreground">Total</Text>
                  <Text className="text-2xl font-bold text-primary">
                    ${totalPrice.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Actions */}
              <View className="gap-3 mt-6 pb-8">
                <TouchableOpacity
                  className="bg-primary px-6 py-4 rounded-lg"
                  onPress={handleCheckout}
                >
                  <Text className="text-white font-bold text-center text-lg">
                    Proceed to Checkout
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="px-6 py-3 rounded-lg border border-border"
                  onPress={() => router.push("/(tabs)/browse")}
                >
                  <Text className="text-foreground font-semibold text-center">
                    Continue Shopping
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="px-6 py-3"
                  onPress={handleClearCart}
                >
                  <Text className="text-error font-semibold text-center">Clear Cart</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
