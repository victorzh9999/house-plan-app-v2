import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, TextInput } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function CustomizationScreen() {
  const [bedrooms, setBedrooms] = useState("");
  const [bathrooms, setBathrooms] = useState("");
  const [squareFootage, setSquareFootage] = useState("");
  const [style, setStyle] = useState("Modern");
  const [budget, setBudget] = useState("$300,000 - $500,000");
  const [requirements, setRequirements] = useState("");
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const createCustomizationMutation = trpc.customization.create.useMutation();
  const generateMutation = trpc.customization.generate.useMutation();

  const handleGeneratePlan = async () => {
    if (!bedrooms || !bathrooms) {
      alert("Please fill in at least bedrooms and bathrooms");
      return;
    }

    setIsGenerating(true);
    try {
      const customizationId = await createCustomizationMutation.mutateAsync({
        bedrooms: parseInt(bedrooms),
        bathrooms: parseInt(bathrooms),
        squareFootage: squareFootage ? parseInt(squareFootage) : undefined,
        style,
        budget,
        specialRequirements: requirements,
      });

      const result = await generateMutation.mutateAsync({ id: customizationId.requestId });
      setGeneratedPlan(result.floorPlan);
    } catch (error) {
      console.error("Error generating plan:", error);
      alert("Failed to generate floor plan. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const styles = ["Modern", "Traditional", "Contemporary", "Rustic", "Mediterranean"];
  const budgets = ["$200,000 - $300,000", "$300,000 - $500,000", "$500,000 - $750,000", "$750,000+"];

  if (generatedPlan) {
    return (
      <ScreenContainer className="p-0">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
          {/* Header */}
          <View className="bg-primary px-6 py-6">
            <Text className="text-3xl font-bold text-white">Your Floor Plan</Text>
            <Text className="text-white/80 mt-1">AI-Generated Design</Text>
          </View>

          {/* Plan Details */}
          <View className="px-6 py-8 gap-6 pb-12">
            <View className="bg-surface rounded-xl p-6 border border-border gap-4">
              <Text className="text-2xl font-bold text-foreground">Floor Plan Preview</Text>
              <View className="bg-primary/10 rounded-lg p-4 min-h-64">
                <Text className="text-foreground text-base leading-relaxed">
                  {typeof generatedPlan === "string"
                    ? generatedPlan
                    : JSON.stringify(generatedPlan, null, 2)}
                </Text>
              </View>
            </View>

            {/* Actions */}
            <View className="gap-3">
              <TouchableOpacity
                className="bg-primary px-6 py-4 rounded-lg"
                onPress={() => alert("Added to cart!")}
              >
                <Text className="text-white font-bold text-center text-lg">Add to Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="px-6 py-3 rounded-lg border border-border"
                onPress={() => setGeneratedPlan(null)}
              >
                <Text className="text-foreground font-semibold text-center">Generate New Plan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-0">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="bg-primary px-6 py-6">
          <Text className="text-3xl font-bold text-white">Custom Design</Text>
          <Text className="text-white/80 mt-1">AI-Powered Floor Plan Generator</Text>
        </View>

        {/* Form */}
        <View className="px-6 py-8 gap-6 pb-12">
          {/* Bedrooms */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Bedrooms</Text>
            <TextInput
              placeholder="e.g., 3"
              placeholderTextColor="#9BA1A6"
              value={bedrooms}
              onChangeText={setBedrooms}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>

          {/* Bathrooms */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Bathrooms</Text>
            <TextInput
              placeholder="e.g., 2"
              placeholderTextColor="#9BA1A6"
              value={bathrooms}
              onChangeText={setBathrooms}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>

          {/* Square Footage */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Square Footage (Optional)</Text>
            <TextInput
              placeholder="e.g., 2000"
              placeholderTextColor="#9BA1A6"
              value={squareFootage}
              onChangeText={setSquareFootage}
              keyboardType="number-pad"
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>

          {/* Style */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Architectural Style</Text>
            <View className="flex-row flex-wrap gap-2">
              {styles.map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setStyle(s)}
                  className={`px-4 py-2 rounded-lg border ${
                    style === s
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      style === s ? "text-white" : "text-foreground"
                    }`}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Budget */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Budget Range</Text>
            <View className="gap-2">
              {budgets.map((b) => (
                <TouchableOpacity
                  key={b}
                  onPress={() => setBudget(b)}
                  className={`px-4 py-3 rounded-lg border ${
                    budget === b
                      ? "bg-primary border-primary"
                      : "bg-surface border-border"
                  }`}
                >
                  <Text
                    className={`text-sm font-semibold ${
                      budget === b ? "text-white" : "text-foreground"
                    }`}
                  >
                    {b}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Special Requirements */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground">Special Requirements</Text>
            <TextInput
              placeholder="e.g., Home office, large kitchen, pool..."
              placeholderTextColor="#9BA1A6"
              value={requirements}
              onChangeText={setRequirements}
              multiline
              numberOfLines={4}
              className="bg-surface border border-border rounded-lg px-4 py-3 text-foreground"
            />
          </View>

          {/* Generate Button */}
          <TouchableOpacity
            className="bg-primary px-6 py-4 rounded-lg mt-4"
            onPress={handleGeneratePlan}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-center text-lg">
                Generate Floor Plan
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
