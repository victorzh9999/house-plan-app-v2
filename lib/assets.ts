import { Platform } from "react-native";
import { getApiBaseUrl } from "@/constants/oauth";

/**
 * Convert a relative asset path to a full URL that works on all platforms.
 * 
 * Examples:
 * - Web: http://localhost:3000/assets/images/products/cozy-cottage/image029.png
 * - Mobile: http://192.168.1.100:3000/assets/images/products/cozy-cottage/image029.png
 * 
 * @param assetPath - Path from database (e.g., "http://localhost:3000/assets/images/...")
 * @returns Full URL that works on the current platform
 */
export function getAssetUrl(assetPath: string): string {
  if (!assetPath) return "";
  
  // If it's already an external URL (https://), return as-is
  if (assetPath.startsWith("https://") || assetPath.startsWith("http://") && !assetPath.includes("localhost")) {
    return assetPath;
  }
  
  // Extract the path after /assets/
  const match = assetPath.match(/\/assets\/(.+)/);
  if (!match) return assetPath;
  
  const relativePath = match[1];
  const apiBaseUrl = getApiBaseUrl();
  
  return `${apiBaseUrl}/assets/${relativePath}`;
}
