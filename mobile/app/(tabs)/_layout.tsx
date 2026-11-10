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
        name="can-i-run-it"
        options={{
          title: 'Games',
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Squads',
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
        name="calculators"
        options={{
          href: null,
          title: 'Calculators',
        }}
      />
    </Tabs>
  );
}
