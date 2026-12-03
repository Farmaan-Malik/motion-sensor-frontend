import { Platform } from "react-native";

// Android emulators reach the host machine on 10.0.2.2, not localhost.
const DEV_FALLBACK = Platform.select({
  android: "http://10.0.2.2:8000",
  default: "http://localhost:8000",
});

/**
 * Set EXPO_PUBLIC_API_URL in a .env file to point at a real server. A physical
 * device cannot reach "localhost", so use the host machine's LAN IP there,
 * e.g. EXPO_PUBLIC_API_URL=http://192.168.1.20:8000
 */
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? DEV_FALLBACK;

export const REQUEST_TIMEOUT_MS = 30_000;
