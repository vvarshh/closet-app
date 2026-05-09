import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function CoverSlide({ stats }: { stats: WrappedStats }) {
  const start = new Date(stats.week.start).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  const end = new Date(stats.week.end).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 2, color: 'rgba(245,241,234,0.7)', marginBottom: 16 }}>WEEK {stats.week.number} · {start}–{end}</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 80, lineHeight: 70, color: PALETTE.cream, letterSpacing: -3, textAlign: 'center' }}>
        Your{'\n'}<Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>week,</Text>{'\n'}in <Text style={{ fontFamily: FONTS.displayItalic }}>fits.</Text>
      </Text>
      <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: 'rgba(245,241,234,0.7)', marginTop: 24, lineHeight: 20, textAlign: 'center' }}>
        7 days · {stats.outfitsLogged} outfit{stats.outfitsLogged !== 1 ? 's' : ''}{'\n'}let's look back
      </Text>
    </View>
  );
}
