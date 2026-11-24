import React from 'react';
import { Tabs } from 'expo-router';
import { MaterialBottomTabBar } from '../../src/components/MaterialBottomTabBar';
import { GamerBaseTopNavbar } from '../../src/components/GamerBaseTopNavbar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <MaterialBottomTabBar {...props} />}
      screenOptions={{
        header: () => <GamerBaseTopNavbar />,
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: 'Watchlist',
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: 'Community',
        }}
      />
      <Tabs.Screen
        name="benchmarks"
        options={{
          title: 'Benchmarks',
        }}
      />
      <Tabs.Screen
        name="squads"
        options={{
          href: null,
          title: 'Squads',
        }}
      />
      <Tabs.Screen
        name="can-i-run-it"
        options={{
          href: null,
          title: 'Discover',
        }}
      />
      <Tabs.Screen
        name="calculators"
        options={{
          href: null,
          title: 'Calculators',
        }}
      />
    </Tabs>
  );
}
