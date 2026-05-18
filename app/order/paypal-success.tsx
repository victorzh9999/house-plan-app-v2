/**
 * PayPal returns the user here after successful payment approval.
 * URL shape: /order/paypal-success?localOrderId=<id>&token=<paypalOrderId>&PayerID=<id>
 *
 * This page captures the payment server-side, then navigates to the order detail screen.
 */
import { useEffect, useRef } from "react";
import { View, Text, ActivityIndicator, TouchableOpacity } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";

export default function PayPalSuccessScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams<{
    localOrderId: string;
    token: string; // PayPal order ID
    PayerID: string;
  }>();

  const hasCapture = useRef(false);

  const captureMutation = trpc.orders.capturePaypalOrder.useMutation({
    onSuccess: ({ orderId }) => {
      // Give React a tick to flush state before navigating
      setTimeout(() => {
        router.replace(`/order/${orderId}`);
      }, 100);
    },
  });

  useEffect(() => {
    if (hasCapture.current) return;
    const localOrderId = params.localOrderId ? parseInt(params.localOrderId) : 0;
    const paypalOrderId = params.token ?? "";

    if (!localOrderId || !paypalOrderId) return;

    hasCapture.current = true;
    captureMutation.mutate({ localOrderId, paypalOrderId });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.localOrderId, params.token]);

  const isError = captureMutation.isError;
  const errorMessage = captureMutation.error?.message ?? "An unexpected error occurred.";

  if (isError) {
    return (
      <ScreenContainer>
        <View className="flex-1 items-center justify-center p-8 gap-4">
          <Text className="text-5xl">❌</Text>
          <Text className="text-2xl font-bold text-foreground text-center">Payment Failed</Text>
          <Text className="text-muted text-center">{errorMessage}</Text>
          <TouchableOpacity
            className="bg-primary px-6 py-3 rounded-lg mt-4"
            onPress={() => router.replace("/checkout")}
          >
            <Text className="text-white font-semibold">Return to Checkout</Text>
          </TouchableOpacity>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="flex-1 items-center justify-center p-8 gap-4">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-xl font-semibold text-foreground mt-4">Confirming your payment…</Text>
        <Text className="text-muted text-center">
          Please wait while we finalize your order. Do not close this page.
        </Text>
      </View>
    </ScreenContainer>
  );
}
