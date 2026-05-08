// app/(tabs)/_layout.tsx
import { Tabs } from 'expo-router';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { PALETTE, FONTS } from '@/constants/theme';

function TabIcon({ name, color }: { name: string; color: string }) {
  const strokeProps = {
    stroke: color,
    strokeWidth: 1.6,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (name === 'plus') return (
    <Svg width={22} height={22} viewBox="0 0 24 24" {...strokeProps}>
      <Circle cx="12" cy="12" r="9.5" />
      <Path d="M12 7.5v9M7.5 12h9" />
    </Svg>
  );
  if (name === 'grid') return (
    <Svg width={22} height={22} viewBox="0 0 24 24" {...strokeProps}>
      <Rect x="4" y="4" width="7" height="7" />
      <Rect x="13" y="4" width="7" height="7" />
      <Rect x="4" y="13" width="7" height="7" />
      <Rect x="13" y="13" width="7" height="7" />
    </Svg>
  );
  if (name === 'book') return (
    <Svg width={22} height={22} viewBox="0 0 24 24" {...strokeProps}>
      <Path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4z" />
      <Path d="M5 17a3 3 0 0 1 3-3h11" />
    </Svg>
  );
  if (name === 'star') return (
    <Svg width={22} height={22} viewBox="0 0 24 24" {...strokeProps}>
      <Path d="M12 3l2.6 5.8 6.4.6-4.8 4.3 1.4 6.3L12 17l-5.6 3 1.4-6.3L3 9.4l6.4-.6L12 3z" />
    </Svg>
  );
  return null;
}

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: PALETTE.cream,
          borderTopWidth: 0,
          elevation: 0,
          paddingTop: 6,
        },
        tabBarActiveTintColor: PALETTE.ink,
        tabBarInactiveTintColor: PALETTE.ink40,
        tabBarLabelStyle: {
          fontFamily: FONTS.bodyMedium,
          fontSize: 10,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Today', tabBarIcon: ({ color }) => <TabIcon name="plus" color={color} /> }}
      />
      <Tabs.Screen
        name="closet"
        options={{ title: 'Closet', tabBarIcon: ({ color }) => <TabIcon name="grid" color={color} /> }}
      />
      <Tabs.Screen
        name="diary"
        options={{ title: 'Diary', tabBarIcon: ({ color }) => <TabIcon name="book" color={color} /> }}
      />
      <Tabs.Screen
        name="wrapped"
        options={{ title: 'Wrapped', tabBarIcon: ({ color }) => <TabIcon name="star" color={color} /> }}
      />
    </Tabs>
  );
}
