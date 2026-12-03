import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { NativeTabs } from "expo-router/build/native-tabs/NativeTabs.js";
import { useState } from "react";

export default function RootLayout() {
  // Created once per app mount, not per render.
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <NativeTabs>
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={"house.fill"} md={"home_filled"} />
        </NativeTabs.Trigger>
      </NativeTabs>
    </QueryClientProvider>
  );
}
