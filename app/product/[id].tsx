import { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Image, Alert, Platform } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { getAssetUrl } from "@/lib/assets";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colors = useColors();
  const [quantity, setQuantity] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const utils = trpc.useUtils();

  const productId = typeof id === "string" ? parseInt(id) : Array.isArray(id) ? parseInt(id[0]) : 0;

  // Get user directly from tRPC
  const { data: user, isLoading: userLoading } = trpc.auth.me.useQuery();

  const { data: product, isLoading } = trpc.products.detail.useQuery(
    { id: productId },
    { enabled: productId > 0 }
  );

  const { data: productImages } = trpc.productImages.byProduct.useQuery(
    { productId },
    { enabled: productId > 0 }
  );

  // Sort images by upload order (order field ascending), images only
  const sortedImages = productImages
    ?.filter(img => img.type === "image")
    .slice()
    .sort((a, b) => a.order - b.order);

  const addToCartMutation = trpc.cart.add.useMutation({
    onSuccess: () => {
      // Invalidate cart queries to refetch
      utils.cart.list.invalidate();
      
      if (Platform.OS === 'web') {
        alert("✅ Added to cart successfully!");
      } else {
        Alert.alert("Success", "Added to cart successfully!");
      }
    },
    onError: (error) => {
      if (Platform.OS === 'web') {
        alert("❌ Error: " + error.message);
      } else {
        Alert.alert("Error", error.message);
      }
    },
  });

  const handleAddToCart = () => {
    if (!user) {
      if (Platform.OS === 'web') {
        if (confirm("Please sign in to add items to cart. Sign in now?")) {
          router.push("/auth/signin");
        }
      } else {
        Alert.alert(
          "Sign In Required",
          "Please sign in to add items to cart",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Sign In", onPress: () => router.push("/auth/signin") },
          ]
        );
      }
      return;
    }

    addToCartMutation.mutate({
      productId,
      quantity,
    });
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="mt-4 text-muted">Loading product...</Text>
        </View>
      </ScreenContainer>
    );
  }

  if (!product) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center p-6">
          <Text className="text-2xl font-bold text-foreground mb-2">Product Not Found</Text>
          <Text className="text-muted text-center mb-6">
            The product could not be found.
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

  const specs = product.specifications as Record<string, any> || {};

  return (
    <ScreenContainer className="p-0">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header with Back Button and User Info */}
        <View className="px-4 py-3 flex-row items-center justify-between bg-surface border-b border-border">
          <View className="flex-row items-center gap-4 flex-1">
            <TouchableOpacity
              onPress={() => router.back()}
              className="w-10 h-10 items-center justify-center rounded-full bg-background"
            >
              <Text className="text-xl">←</Text>
            </TouchableOpacity>
            <Text className="text-xl font-bold text-foreground">Product Details</Text>
          </View>
          {user && (
            <TouchableOpacity 
              onPress={() => router.push("/checkout")}
              className="bg-primary rounded-full px-4 py-2"
            >
              <Text className="text-xs font-bold text-white">Checkout</Text>
            </TouchableOpacity>
          )}
          {!user && !userLoading && (
            <TouchableOpacity 
              onPress={() => router.push("/auth/signin")}
              className="bg-primary/10 rounded-full px-3 py-1.5"
            >
              <Text className="text-xs font-semibold text-primary">Sign In</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Product Images Gallery */}
        <View className="relative">
          {sortedImages && sortedImages.length > 0 ? (
            <>
              <TouchableOpacity 
                onPress={() => router.push(`/images/${productId}?initialIndex=${currentImageIndex}`)} 
                activeOpacity={0.9}
                className="w-full"
              >
                <Image
                  source={{ uri: getAssetUrl(sortedImages[currentImageIndex]?.imageUrl || "") }}
                  className="w-full h-64 bg-surface"
                  resizeMode="cover"
                />
                {/* Zoom hint overlay */}
                <View className="absolute top-2 right-2 bg-black/50 px-2 py-1 rounded">
                  <Text className="text-white text-xs">🔍 Tap to view full</Text>
                </View>
              </TouchableOpacity>
              
              {/* Image Navigation Dots */}
              {sortedImages.length > 1 && (
                <View className="absolute bottom-4 left-0 right-0 flex-row justify-center gap-2" pointerEvents="box-none">
                  {sortedImages.map((_, index) => (
                    <TouchableOpacity
                      key={index}
                      onPress={(e) => {
                        e.stopPropagation();
                        setCurrentImageIndex(index);
                      }}
                      className={`w-2 h-2 rounded-full ${
                        index === currentImageIndex ? "bg-white" : "bg-white/50"
                      }`}
                    />
                  ))}
                </View>
              )}
              
              {/* Previous/Next Buttons */}
              {sortedImages.length > 1 && (
                <>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length);
                    }}
                    className="absolute left-4 top-1/2 -mt-5 w-10 h-10 items-center justify-center rounded-full bg-black/50"
                  >
                    <Text className="text-white text-xl">←</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation();
                      setCurrentImageIndex((prev) => (prev + 1) % sortedImages.length);
                    }}
                    className="absolute right-4 top-1/2 -mt-5 w-10 h-10 items-center justify-center rounded-full bg-black/50"
                  >
                    <Text className="text-white text-xl">→</Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          ) : (
            <Image
              source={{ uri: getAssetUrl(product.imageUrl || "") }}
              className="w-full h-64 bg-surface"
              resizeMode="cover"
            />
          )}
        </View>

        {/* Product Info */}
        <View className="p-4 gap-4">
          {/* Title and Price */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">{product.name}</Text>
            <Text className="text-3xl font-bold text-primary">${Number(product.price).toFixed(2)}</Text>
            <View className="bg-primary/10 self-start px-3 py-1 rounded-full mt-2">
              <Text className="text-sm font-semibold text-primary capitalize">
                {product.category}
              </Text>
            </View>
          </View>

          {/* Description */}
          <View className="gap-2">
            <Text className="text-xl font-bold text-foreground">Description</Text>
            <Text className="text-base text-muted leading-6">
              {product.description || "No description available"}
            </Text>
          </View>

          {/* Specifications */}
          {Object.keys(specs).length > 0 && (
            <View className="gap-3">
              <Text className="text-lg font-bold text-foreground">Specifications</Text>
              <View className="bg-surface rounded-lg border border-border p-4 gap-3">
                {Object.entries(specs).map(([key, value]) => (
                  <View key={key} className="flex-row justify-between py-2 border-b border-border">
                    <Text className="text-sm font-semibold text-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </Text>
                    <Text className="text-sm text-muted">{String(value)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Quantity Selector */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Quantity</Text>
            <View className="flex-row items-center gap-4">
              <TouchableOpacity
                className="w-12 h-12 bg-surface border border-border rounded-lg items-center justify-center"
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text className="text-xl font-bold text-foreground">−</Text>
              </TouchableOpacity>
              <View className="flex-1 items-center">
                <Text className="text-2xl font-bold text-foreground">{quantity}</Text>
              </View>
              <TouchableOpacity
                className="w-12 h-12 bg-surface border border-border rounded-lg items-center justify-center"
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text className="text-xl font-bold text-foreground">+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Total Price */}
          <View className="bg-surface rounded-lg border border-border p-4 flex-row items-center justify-between">
            <Text className="text-lg font-semibold text-foreground">Total:</Text>
            <Text className="text-2xl font-bold text-primary">
              ${(product.price * quantity).toFixed(2)}
            </Text>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            className={`px-8 py-4 rounded-lg ${
              addToCartMutation.isPending ? 'bg-primary/50' : 'bg-primary'
            }`}
            onPress={handleAddToCart}
            disabled={addToCartMutation.isPending}
          >
            {addToCartMutation.isPending ? (
              <View className="flex-row items-center justify-center gap-2">
                <ActivityIndicator color="white" />
                <Text className="text-white font-bold text-center text-lg">Adding...</Text>
              </View>
            ) : (
              <Text className="text-white font-bold text-center text-lg">Add to Cart</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
