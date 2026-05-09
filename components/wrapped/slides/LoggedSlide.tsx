import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function LoggedSlide({ stats }: { stats: WrappedStats }) {
  const diff = stats.outfitsLogged - stats.outfitsLastWeek;
  return (
    <View style={{ alignItems: 'center' }}>
      <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: 'rgba(245,241,234,0.7)', marginBottom: 8 }}>You logged</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 160, lineHeight: 140, color: PALETTE.terracotta, letterSpacing: -8 }}>{stats.outfitsLogged}</Text>
      <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream, marginTop: 8 }}>outfits this week</Text>
      <Text style={{ fontFamily: FONTS.body, fontSize: 12, color: 'rgba(245,241,234,0.6)', marginTop: 24, lineHeight: 20, textAlign: 'center' }}>
        {diff > 0 ? `+${diff} from last week.` : diff < 0 ? `${diff} from last week.` : 'Same as last week.'}
      </Text>
    </View>
  );
}
