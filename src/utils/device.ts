import * as Device from "expo-device";
import { Platform } from "react-native";

/**
 * A human-readable device identifier for the recording's `device` field,
 * e.g. "iPhone 15 Pro (iOS 18.0)". Falls back to the platform when running
 * somewhere expo-device cannot identify, such as the web.
 */
export function getDeviceLabel(): string {
  const model = Device.modelName || Device.deviceName || Platform.OS;
  const os = [Device.osName, Device.osVersion].filter(Boolean).join(" ");
  return os ? `${model} (${os})` : model;
}
