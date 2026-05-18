import { View, Text, TouchableOpacity, Linking } from "react-native";

export function AppFooter() {
  const currentYear = new Date().getFullYear();

  const openLink = (url: string) => {
    Linking.openURL(url).catch((err) => console.error('Failed to open URL:', err));
  };

  return (
    <View className="bg-surface border-t border-border px-4 py-4">
      <View className="flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-xs text-muted">
            © {currentYear} HomeUp. All rights reserved.
          </Text>
        </View>
        <View className="flex-row items-center gap-4">
          <TouchableOpacity onPress={() => openLink('https://example.com/privacy')}>
            <Text className="text-xs text-primary font-semibold">Privacy</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink('https://example.com/terms')}>
            <Text className="text-xs text-primary font-semibold">Terms</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => openLink('https://example.com/contact')}>
            <Text className="text-xs text-primary font-semibold">Contact</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
