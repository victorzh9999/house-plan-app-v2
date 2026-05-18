import { useState, useRef } from "react";
import { View, Text, TouchableOpacity, Dimensions, ScrollView, Animated } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { getAssetUrl } from "@/lib/assets";

export default function ImageGalleryScreen() {
  const { productId, initialIndex } = useLocalSearchParams();
  const router = useRouter();
  const [currentImageIndex, setCurrentImageIndex] = useState(
    typeof initialIndex === "string" ? parseInt(initialIndex) : 0
  );
  const [isZoomed, setIsZoomed] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const prodId = typeof productId === "string" ? parseInt(productId) : 
                 Array.isArray(productId) ? parseInt(productId[0]) : 0;

  const { data: productImages } = trpc.productImages.byProduct.useQuery(
    { productId: prodId },
    { enabled: prodId > 0 }
  );

  // Sort images by imageUrl string in increasing order
  const sortedImages = productImages?.slice().sort((a, b) => {
    return a.imageUrl.localeCompare(b.imageUrl);
  });

  const { width, height } = Dimensions.get('window');

  // Zoom functionality
  const scale = useRef(new Animated.Value(1)).current;
  const lastTap = useRef<number | null>(null);

  const scrollToIndex = (index: number) => {
    scrollViewRef.current?.scrollTo({ x: index * width, y: 0, animated: true });
    setCurrentImageIndex(index);
  };

  const handleDoubleTap = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 300;

    if (lastTap.current && now - lastTap.current < DOUBLE_TAP_DELAY) {
      // Double tap detected
      if (isZoomed) {
        // Zoom out
        Animated.spring(scale, {
          toValue: 1,
          useNativeDriver: true,
        }).start();
        setIsZoomed(false);
      } else {
        // Zoom in
        Animated.spring(scale, {
          toValue: 2,
          useNativeDriver: true,
        }).start();
        setIsZoomed(true);
      }
    } else {
      lastTap.current = now;
    }
  };

  return (
    <ScreenContainer className="p-0 bg-black">
      {/* Header */}
      <View className="absolute top-0 left-0 right-0 z-10 bg-black/80 px-4 py-4 flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => router.back()}
          className="w-10 h-10 items-center justify-center rounded-full bg-white/20"
        >
          <Text className="text-white text-xl">←</Text>
        </TouchableOpacity>
        
        {sortedImages && sortedImages.length > 0 && (
          <View className="bg-white/20 px-4 py-2 rounded-full">
            <Text className="text-white font-semibold">
              {currentImageIndex + 1} / {sortedImages.length}
            </Text>
          </View>
        )}
        
        <View className="w-10" />
      </View>

      {/* Image Display */}
      {sortedImages && sortedImages.length > 0 && (
        <ScrollView 
          ref={scrollViewRef}
          horizontal 
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          scrollEnabled={!isZoomed}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(event.nativeEvent.contentOffset.x / width);
            setCurrentImageIndex(index);
          }}
          contentOffset={{ x: currentImageIndex * width, y: 0 }}
        >
          {sortedImages.map((image, index) => (
            <TouchableOpacity 
              key={index} 
              style={{ width, height }}
              activeOpacity={1}
              onPress={handleDoubleTap}
            >
              <ScrollView
                contentContainerStyle={{ 
                  flexGrow: 1,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
                maximumZoomScale={3}
                minimumZoomScale={1}
                showsVerticalScrollIndicator={false}
                showsHorizontalScrollIndicator={false}
              >
                <Animated.Image
                  source={{ uri: getAssetUrl(image.imageUrl) }}
                  style={{ 
                    width, 
                    height,
                    transform: [{ scale }]
                  }}
                  resizeMode="contain"
                />
              </ScrollView>
              
              {/* Zoom hint */}
              {!isZoomed && index === currentImageIndex && (
                <View className="absolute top-20 left-0 right-0 items-center">
                  <View className="bg-black/50 px-3 py-1 rounded-full">
                    <Text className="text-white text-xs">Double tap to zoom</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}

      {/* Navigation Arrows */}
      {sortedImages && sortedImages.length > 1 && !isZoomed && (
        <>
          {currentImageIndex > 0 && (
            <TouchableOpacity
              onPress={() => scrollToIndex(Math.max(0, currentImageIndex - 1))}
              className="absolute left-4 top-1/2 -mt-6 w-12 h-12 items-center justify-center rounded-full bg-white/30"
            >
              <Text className="text-white text-2xl font-bold">←</Text>
            </TouchableOpacity>
          )}
          
          {currentImageIndex < sortedImages.length - 1 && (
            <TouchableOpacity
              onPress={() => scrollToIndex(Math.min(sortedImages.length - 1, currentImageIndex + 1))}
              className="absolute right-4 top-1/2 -mt-6 w-12 h-12 items-center justify-center rounded-full bg-white/30"
            >
              <Text className="text-white text-2xl font-bold">→</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {/* Dots Navigation */}
      {sortedImages && sortedImages.length > 1 && !isZoomed && (
        <View className="absolute bottom-8 left-0 right-0 flex-row justify-center gap-2">
          {sortedImages.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => scrollToIndex(index)}
              className={`w-2 h-2 rounded-full ${
                index === currentImageIndex ? "bg-white" : "bg-white/50"
              }`}
            />
          ))}
        </View>
      )}
    </ScreenContainer>
  );
}
