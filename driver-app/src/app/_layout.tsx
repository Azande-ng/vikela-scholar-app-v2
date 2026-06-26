import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      {/* The Dashboard Screen */}
      <Stack.Screen name="index" options={{ headerShown: false }} />
      
      {/* The Route/Scholars Screen */}
      <Stack.Screen name="route" options={{ headerShown: false }} />
    </Stack>
  );
}