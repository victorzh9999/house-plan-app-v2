import { Platform, TouchableOpacity, Text, View } from "react-native";
import { useViewMode } from "@/lib/view-mode-provider";

/**
 * Floating button (web-only) that toggles between desktop and mobile view modes.
 * Rendered as a fixed-position element at the bottom-right of the screen.
 */
export function ViewModeToggle() {
  const { isMobileView, toggleViewMode } = useViewMode();
  if (Platform.OS !== "web") return null;

  return (
    <View
      style={{
        // @ts-ignore – 'fixed' is valid on web
        position: "fixed",
        bottom: 72,
        right: 16,
        zIndex: 9999,
      }}
    >
      <TouchableOpacity
        onPress={toggleViewMode}
        activeOpacity={0.85}
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          backgroundColor: "#0A5F7F",
          borderRadius: 24,
          paddingHorizontal: 14,
          paddingVertical: 9,
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        <Text style={{ fontSize: 16 }}>{isMobileView ? "🖥️" : "📱"}</Text>
        <Text style={{ color: "#fff", fontWeight: "600", fontSize: 13 }}>
          {isMobileView ? "Desktop View" : "Mobile View"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}
