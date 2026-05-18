import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useColors } from "@/hooks/use-colors";
import { useState } from "react";

export default function ModificationsScreen() {
  const colors = useColors();
  const [drawingUrl, setDrawingUrl] = useState("");
  const [requirements, setRequirements] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const { data: requests, isLoading, refetch } = trpc.modifications.list.useQuery();
  const createMutation = trpc.modifications.create.useMutation();

  const handleSubmitRequest = async () => {
    if (!requirements.trim()) {
      alert("Please describe the modifications you need");
      return;
    }

    setIsSubmitting(true);
    try {
      await createMutation.mutateAsync({
        originalDrawingUrl: drawingUrl || undefined,
        requirements,
      });
      setSubmitted(true);
      setRequirements("");
      setDrawingUrl("");
      refetch();
      setTimeout(() => setSubmitted(false), 3000);
    } catch (error) {
      console.error("Error submitting request:", error);
      alert("Failed to submit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "#10B981";
      case "in_progress":
        return "#3B82F6";
      case "pending":
        return "#F59E0B";
      case "rejected":
        return "#EF4444";
      default:
        return "#6B7280";
    }
  };

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-3xl font-bold text-white">Modification Service</Text>
          <Text className="text-white/80 mt-1">Request changes to your drawings</Text>
        </View>

        {/* Content */}
        <View className="px-6 py-8 gap-6 pb-12">
          {/* Request Form */}
          <View className="bg-surface rounded-xl p-6 border border-border gap-4">
            <Text className="text-lg font-bold text-foreground">New Modification Request</Text>

            {/* Drawing URL */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Drawing URL (Optional)</Text>
              <TextInput
                placeholder="https://example.com/drawing.pdf"
                placeholderTextColor="#9BA1A6"
                value={drawingUrl}
                onChangeText={setDrawingUrl}
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
              <Text className="text-xs text-muted">
                Or you can upload drawings after submitting the request
              </Text>
            </View>

            {/* Requirements */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">Modification Requirements</Text>
              <TextInput
                placeholder="Describe the changes you need..."
                placeholderTextColor="#9BA1A6"
                value={requirements}
                onChangeText={setRequirements}
                multiline
                numberOfLines={5}
                className="bg-background border border-border rounded-lg px-4 py-3 text-foreground"
              />
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              className="bg-primary px-6 py-3 rounded-lg mt-2"
              onPress={handleSubmitRequest}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-center">Submit Request</Text>
              )}
            </TouchableOpacity>

            {submitted && (
              <View className="bg-success/10 rounded-lg p-3">
                <Text className="text-success font-semibold text-center">
                  ✓ Request submitted successfully!
                </Text>
              </View>
            )}
          </View>

          {/* Requests List */}
          <View className="gap-3">
            <Text className="text-lg font-bold text-foreground">Your Requests</Text>

            {isLoading ? (
              <View className="h-40 items-center justify-center">
                <ActivityIndicator size="large" color={colors.primary} />
              </View>
            ) : !requests || requests.length === 0 ? (
              <View className="bg-surface rounded-xl p-6 border border-border items-center gap-2">
                <Text className="text-2xl">📋</Text>
                <Text className="text-sm text-muted">No modification requests yet</Text>
              </View>
            ) : (
              requests.map((request) => (
                <View
                  key={request.id}
                  className="bg-surface rounded-xl p-4 border border-border gap-3"
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-base font-bold text-foreground">
                        Request #{request.id}
                      </Text>
                      <Text className="text-xs text-muted mt-1">
                        {new Date(request.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <View
                      className="px-2 py-1 rounded-full"
                      style={{ backgroundColor: `${getStatusColor(request.status)}20` }}
                    >
                      <Text
                        className="text-xs font-semibold capitalize"
                        style={{ color: getStatusColor(request.status) }}
                      >
                        {request.status.replace("_", " ")}
                      </Text>
                    </View>
                  </View>

                  <View className="border-t border-border pt-3">
                    <Text className="text-sm text-muted" numberOfLines={2}>
                      {request.requirements}
                    </Text>
                  </View>

                  {request.modifiedDrawingUrl && (
                    <TouchableOpacity className="bg-primary/10 px-3 py-2 rounded-lg">
                      <Text className="text-primary font-semibold text-center text-sm">
                        Download Modified Drawing
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
