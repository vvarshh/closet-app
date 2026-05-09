import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
const VIBE_COLORS: Record<string, string> = { casual: '#F5F1EA', dressy: '#C8654A', experimental: '#5A6B4A', gym: '#D4B574', lazy: '#D4A89C' };
export function VibeSlide({ stats }: { stats: WrappedStats }) {
  const top = stats.vibeBreakdown[0];
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>VIBE BREAKDOWN</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: PALETTE.cream, lineHeight: 34, letterSpacing: -1, marginBottom: 24 }}>
        You were <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>mostly</Text> {top?.vibe ?? 'varied'}.
      </Text>
      <View style={{ gap: 10 }}>
        {stats.vibeBreakdown.map((v, i) => (
          <View key={i}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>{v.vibe}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 11, color: 'rgba(245,241,234,0.7)' }}>{v.pct}%</Text>
            </View>
            <View style={{ height: 4, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 2, overflow: 'hidden' }}>
              <View style={{ width: `${v.pct}%` as `${number}%`, height: '100%', backgroundColor: VIBE_COLORS[v.vibe] ?? PALETTE.cream }} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
