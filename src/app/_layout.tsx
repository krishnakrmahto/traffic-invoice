import '@/lib/ride-location-task';

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';

import { AppProvider, useApp } from '@/context/app-context';
import { Colors, Fonts } from '@/constants/theme';
import { useRideBubble } from '@/hooks/use-ride-bubble';

SplashScreen.preventAutoHideAsync();

const LightNav = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.light.background,
    card: Colors.light.background,
    text: Colors.light.text,
    border: Colors.light.rule,
    primary: Colors.light.text,
  },
};

const DarkNav = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: Colors.dark.background,
    card: Colors.dark.background,
    text: Colors.dark.text,
    border: Colors.dark.rule,
    primary: Colors.dark.text,
  },
};

function RootNavigator() {
  const colorScheme = useColorScheme();
  const { ready } = useApp();
  useRideBubble();
  const [fontsLoaded, fontError] = useFonts({
    'Anek-Medium': require('../../assets/fonts/Anek-Medium.ttf'),
    'Anek-Bold': require('../../assets/fonts/Anek-Bold.ttf'),
    'AnekCondensed-SemiBold': require('../../assets/fonts/AnekCondensed-SemiBold.ttf'),
    'AnekCondensed-ExtraBold': require('../../assets/fonts/AnekCondensed-ExtraBold.ttf'),
    'CourierPrime-Regular': require('../../assets/fonts/CourierPrime-Regular.ttf'),
    'CourierPrime-Bold': require('../../assets/fonts/CourierPrime-Bold.ttf'),
  });

  useEffect(() => {
    if (ready && (fontsLoaded || fontError)) {
      void SplashScreen.hideAsync();
    }
  }, [ready, fontsLoaded, fontError]);

  if (!ready || (!fontsLoaded && !fontError)) {
    return null;
  }

  const dark = colorScheme === 'dark';

  return (
    <ThemeProvider value={dark ? DarkNav : LightNav}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: dark ? Colors.dark.background : Colors.light.background },
          headerTintColor: dark ? Colors.dark.text : Colors.light.text,
          headerTitleStyle: { fontFamily: Fonts.display, fontSize: 22 },
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          contentStyle: { backgroundColor: dark ? Colors.dark.background : Colors.light.background },
        }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="setup" options={{ title: 'Set up the meter' }} />
        <Stack.Screen name="bill" options={{ title: 'Your bill' }} />
        <Stack.Screen
          name="ride/index"
          options={{ title: 'Live ride', headerShown: false, headerBackVisible: false }}
        />
        <Stack.Screen name="ride/[id]" options={{ title: 'Ride over' }} />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <RootNavigator />
    </AppProvider>
  );
}
