// components/log/StreakBadge.tsx
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

export function StreakBadge({ current, best }: { current: number; best: number }) {
  return (
    <View style={{
      marginTop: 20, padding: 10,
      backgroundColor: PALETTE.paper, borderRadius: 12,
      flexDirection: 'row', alignItems: 'center', gap: 10,
      borderWidth: 1, borderColor: PALETTE.ink08,
    }}>
      <View style={{
        width: 28, height: 28, borderRadius: 14,
        backgroundColor: PALETTE.terracotta,
        alignItems: 'center', justifyContent: 'center',
      }}>
        <Text style={{ fontFamily: FONTS.display, fontSize: 13, color: PALETTE.cream }}>{current}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>
          {current} day streak
        </Text>
        <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: PALETTE.ink60 }}>
          Don't break it now —
        </Text>
      </View>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>
        BEST: {best}
      </Text>
    </View>
  );
}
