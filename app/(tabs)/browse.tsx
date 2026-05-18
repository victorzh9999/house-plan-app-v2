import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, FlatList, Image, TextInput } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { getAssetUrl } from "@/lib/assets";
import { useState, useEffect } from "react";
import type { ProductImage } from "@/drizzle/schema";

// Helper function to format product names
const formatProductName = (name: string) => {
  return name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

export default function BrowseScreen() {
  const router = useRouter();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const utils = trpc.useUtils();
  const [productImages, setProductImages] = useState<Record<number, string>>({});

  // Fetch main image for each product
  useEffect(() => {
    if (!products) return;
    
    const fetchImages = async () => {
      const imageMap: Record<number, string> = {};
      
      for (const product of products) {
        if (product.category === "standard") {
          try {
            const images: ProductImage[] = await utils.client.productImages.byProduct.query({ productId: product.id });
            // Sort images by imageUrl string in increasing order
            const sortedImages = images.slice().sort((a, b) => a.imageUrl.localeCompare(b.imageUrl));
            const firstImage = sortedImages.find(img => img.type === 'image');
            if (firstImage) {
              imageMap[product.id] = firstImage.imageUrl;
            } else if (product.imageUrl) {
              imageMap[product.id] = product.imageUrl;
            }
          } catch {
            if (product.imageUrl) {
              imageMap[product.id] = product.imageUrl;
            }
          }
        }
      }
      
      setProductImages(imageMap);
    };
    
    fetchImages();
  }, [products, utils.client.productImages.byProduct]);

  const standardPlans = products?.filter(p => p.category === "standard") || [];
  const filteredPlans = standardPlans.filter(plan =>
    plan.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    plan.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <ScreenContainer className="p-0">
      {/* Fixed Header */}
      <View className="bg-primary px-4 py-4 gap-3">
        <Text className="text-2xl font-bold text-white">House Plans</Text>
        
        {/* Search Bar */}
        <View className="bg-white/20 rounded-xl px-3 py-2 flex-row items-center gap-2">
          <Text className="text-xl text-white/60">🔍</Text>
          <TextInput
            placeholder="Search plans..."
            placeholderTextColor="rgba(255,255,255,0.5)"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="flex-1 text-white text-base"
          />
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Plans Grid */}
        <View className="px-4 py-6 gap-4 pb-12">
          {isLoading ? (
            <View className="h-64 items-center justify-center">
              <ActivityIndicator size="large" color={colors.primary} />
            </View>
          ) : filteredPlans.length === 0 ? (
            <View className="h-64 items-center justify-center gap-2">
              <Text className="text-2xl">🔍</Text>
              <Text className="text-lg font-semibold text-foreground">No plans found</Text>
              <Text className="text-sm text-muted">Try adjusting your search</Text>
            </View>
          ) : (
            <FlatList
              data={filteredPlans}
              keyExtractor={(item) => item.id.toString()}
              scrollEnabled={false}
              numColumns={2}
              columnWrapperStyle={{ gap: 12 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => router.push(`/product/${item.id}`)}
                  className="flex-1 bg-surface rounded-xl overflow-hidden border border-border shadow-sm"
                  activeOpacity={0.8}
                >
                  <Image
                    source={{ uri: getAssetUrl(productImages[item.id] || item.imageUrl || "") }}
                    className="w-full h-40 bg-surface"
                    resizeMode="cover"
                  />
                  <View className="p-2 gap-1">
                    <Text className="text-sm font-bold text-foreground" numberOfLines={2}>
                      {formatProductName(item.name)}
                    </Text>
                    <Text className="text-xl font-bold text-primary">
                      ${Number(item.price).toFixed(2)}
                    </Text>
                    <TouchableOpacity
                      className="bg-primary px-3 py-2 rounded-lg"
                      onPress={() => router.push(`/product/${item.id}`)}
                    >
                      <Text className="text-white font-semibold text-sm text-center">View Details</Text>
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
