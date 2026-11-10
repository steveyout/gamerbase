import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../src/store/useAuthStore';
import { useThemeStore } from '../src/store/useThemeStore';
import { AuthModal } from '../src/components/AuthModal';

export default function RootLayout() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  const { isDark, colors, restoreTheme } = useThemeStore();

  useEffect(() => {
    restoreTheme();
    initializeAuth();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          animation: 'slide_from_right',
          headerStyle: {
            backgroundColor: colors.background,
          },
          headerTintColor: colors.primaryLight,
          headerTitleStyle: {
            color: colors.text,
            fontWeight: '800',
          },
          contentStyle: {
            backgroundColor: colors.background,
          },
        }}
      >
        <Stack.Screen
          name="(tabs)"
          options={{
            headerShown: false,
            animation: 'fade',
          }}
        />
        <Stack.Screen
          name="squad/[id]"
          options={{
            title: 'Squad Room & Live Chat',
            headerBackTitle: 'Lobbies',
            animation: 'slide_from_right',
          }}
        />
        <Stack.Screen
          name="squad/create"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            title: 'Host Squad Lobby',
          }}
        />
        <Stack.Screen
          name="posts/create"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            title: 'Create Community Post',
          }}
        />
        <Stack.Screen
          name="benchmarks/submit"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            title: 'Submit FPS Benchmark',
          }}
        />
        <Stack.Screen
          name="modal"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
            title: 'GamerBase Overview',
          }}
        />
      </Stack>
      <AuthModal />
    </>
  );
}
