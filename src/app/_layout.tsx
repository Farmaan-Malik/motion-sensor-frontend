import { NativeTabs } from "expo-router/build/native-tabs/NativeTabs.js";

export default function RootLayout() {
  return <NativeTabs>
    <NativeTabs.Trigger name="index">
      <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
      <NativeTabs.Trigger.Icon
        sf={'house.fill'}
        md={'home_filled'}
      />
    </NativeTabs.Trigger>
  </NativeTabs>
}
