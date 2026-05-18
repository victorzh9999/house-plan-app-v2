import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, FlatList, Image, Modal, Linking } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { useState, useEffect, useMemo } from "react";
import { useViewMode } from "@/lib/view-mode-provider";
import { getAssetUrl } from "@/lib/assets";
import type { ProductImage } from "@/drizzle/schema";

// Helper function to format product names
const formatProductName = (name: string) => {
  return name.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
};

export default function HomeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { isMobileView } = useViewMode();
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const { data: user, refetch: refetchUser } = trpc.auth.me.useQuery();
  const { logout } = useAuth();
  const utils = trpc.useUtils();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [featuredPlanImages, setFeaturedPlanImages] = useState<Record<number, string>>({});

  const standardPlans = useMemo(() => products?.filter(p => p.category === "standard") || [], [products]);
  const featuredPlans = useMemo(() => standardPlans.filter(p => p.isFeatured), [standardPlans]);
  const featuredPlanIds = featuredPlans.map(p => p.id).join(",");

  useEffect(() => {
    if (!featuredPlans.length) return;
    const fetchImages = async () => {
      const imageMap: Record<number, string> = {};
      for (const plan of featuredPlans) {
        try {
          const images: ProductImage[] = await utils.client.productImages.byProduct.query({ productId: plan.id });
          const firstImage = images.filter(img => img.type === "image").sort((a, b) => a.order - b.order)[0];
          if (firstImage) {
            imageMap[plan.id] = firstImage.imageUrl;
          } else if (plan.imageUrl) {
            imageMap[plan.id] = plan.imageUrl;
          }
        } catch {
          if (plan.imageUrl) imageMap[plan.id] = plan.imageUrl;
        }
      }
      setFeaturedPlanImages(imageMap);
    };
    fetchImages();
  }, [featuredPlanIds, featuredPlans, utils.client.productImages.byProduct]);

  const handleLogoutConfirm = async () => {
    setShowLogoutModal(false);
    await logout();
    // Invalidate the auth query to refetch user data
    utils.auth.me.invalidate();
    // Force refetch to update UI immediately
    refetchUser();
  };

  const services = [
    {
      id: "standard",
      title: "Standard House\nDrawing Sets",
      description: "Browse pre-designed house plans",
      icon: "🏠",
      color: "#0A5F7F",
      onPress: () => router.push("/(tabs)/browse"),
    },
    {
      id: "customized",
      title: "Customized\nDesign",
      description: "AI-powered custom designs",
      icon: "✨",
      color: "#10B981",
      onPress: () => router.push("/(tabs)/customization"),
    },
    {
      id: "modification",
      title: "Modification\nService",
      description: "Modify existing drawings",
      icon: "🔧",
      color: "#F59E0B",
      onPress: () => router.push("/(tabs)/modifications"),
    },
    {
      id: "ai-bid",
      title: "AI Bid",
      description: "Create construction bids online",
      icon: "📋",
      color: "#7C3AED",
      onPress: () => Linking.openURL("https://bid2.homeuponline.com"),
    },
  ];

  return (
    <ScreenContainer className="p-0">
      {/* Hero Section */}
      <View className="bg-primary px-6 py-10">
        <View className="max-w-5xl w-full mx-auto flex-row items-center justify-between">
          <View className="flex-1">
            <Text className="text-4xl font-bold text-white">House Plans</Text>
            <Text className="text-base text-white/80 mt-1">Professional blueprints for your dream home</Text>
          </View>
          {user ? (
            <TouchableOpacity
              onPress={() => setShowLogoutModal(true)}
              className="ml-6 bg-white/20 rounded-full px-5 py-2"
            >
              <Text className="text-white font-semibold text-sm">Logout</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => router.push("/auth/signin")}
              className="ml-6 bg-white/20 rounded-full px-5 py-2"
            >
              <Text className="text-white font-semibold text-sm">Login</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Scrollable Content */}
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>

        {/* Services Section */}
        <View className="px-6 py-8">
          <View className="max-w-5xl w-full mx-auto gap-5">
            <Text className="text-2xl font-bold text-foreground">Our Services</Text>

            <View className={cn("gap-4", isMobileView ? "flex-col" : "flex-row")}>
              {services.map((service) => (
                <TouchableOpacity
                  key={service.id}
                  onPress={service.onPress}
                  activeOpacity={0.8}
                  className="flex-1 bg-surface rounded-2xl p-5 border border-border shadow-sm"
                >
                  <View
                    className="w-14 h-14 rounded-xl items-center justify-center mb-3"
                    style={{ backgroundColor: service.color }}
                  >
                    <Text className="text-3xl" style={{ lineHeight: 40 }}>{service.icon}</Text>
                  </View>
                  <Text className="text-base font-bold text-foreground">{service.title}</Text>
                  <Text className="text-sm text-muted mt-1">{service.description}</Text>
                  <Text className="text-primary font-semibold mt-3 text-sm">Explore →</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Featured Plans Section */}
        <View className="px-6 pb-16 pt-2">
          <View className="max-w-5xl w-full mx-auto gap-5">
            <View className="flex-row items-center justify-between">
              <Text className="text-2xl font-bold text-foreground">Featured Plans</Text>
              <TouchableOpacity onPress={() => router.push("/(tabs)/browse")}>
                <Text className="text-primary font-semibold">View All →</Text>
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View className="h-64 items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : featuredPlans.length === 0 ? (
              <View className="h-64 items-center justify-center gap-2">
                <Text className="text-2xl">⭐</Text>
                <Text className="text-lg font-semibold text-foreground">No Featured Plans</Text>
                <Text className="text-sm text-muted text-center">
                  Mark products as featured in the Admin page
                </Text>
              </View>
            ) : (
              <FlatList
                key={isMobileView ? "mobile" : "desktop"}
                data={featuredPlans}
                keyExtractor={(item) => item.id.toString()}
                scrollEnabled={false}
                numColumns={isMobileView ? 1 : 2}
                columnWrapperStyle={isMobileView ? undefined : { gap: 16 }}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    onPress={() => router.push(`/product/${item.id}`)}
                    className="flex-1 mb-4 bg-surface rounded-2xl overflow-hidden border border-border shadow-sm"
                    activeOpacity={0.85}
                  >
                    <View className="bg-gray-50 w-full" style={{ aspectRatio: 4 / 3 }}>
                      <Image
                        source={{ uri: getAssetUrl(featuredPlanImages[item.id] || item.imageUrl || "") }}
                        style={{ width: "100%", height: "100%" }}
                        resizeMode="contain"
                      />
                    </View>
                    <View className="p-4 gap-2">
                      <Text className="text-base font-bold text-foreground">{formatProductName(item.name)}</Text>
                      <Text className="text-sm text-muted" numberOfLines={2}>{item.description}</Text>
                      <View className="flex-row items-center justify-between mt-2">
                        <Text className="text-xl font-bold text-primary">
                          ${Number(item.price).toFixed(2)}
                        </Text>
                        <View className="bg-primary px-4 py-2 rounded-lg">
                          <Text className="text-white font-semibold text-sm">View Details</Text>
                        </View>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}
              />
            )}
          </View>
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowLogoutModal(false)}
      >
        <View className="flex-1 bg-black/50 items-center justify-center px-6">
          <View className="bg-surface rounded-2xl p-6 w-full max-w-sm gap-4">
            <View className="items-center gap-2">
              <Text className="text-6xl">👋</Text>
              <Text className="text-2xl font-bold text-foreground">Confirm Logout</Text>
              <Text className="text-base text-muted text-center">
                Are you sure you want to logout from your account?
              </Text>
            </View>
            
            <View className="gap-3 mt-2">
              <TouchableOpacity
                onPress={handleLogoutConfirm}
                className="bg-red-500 py-4 rounded-xl"
              >
                <Text className="text-white font-bold text-center text-lg">
                  Yes, Logout
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setShowLogoutModal(false)}
                className="bg-surface border border-border py-4 rounded-xl"
              >
                <Text className="text-foreground font-bold text-center text-lg">
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
