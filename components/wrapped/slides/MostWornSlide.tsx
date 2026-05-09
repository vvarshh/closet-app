import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function MostWornSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.mostWorn) return <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream }}>No repeat wears yet.</Text></View>;
  const { item, daysWorn } = stats.mostWorn;
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>MOST WORN</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 34, color: PALETTE.cream, lineHeight: 36, letterSpacing: -1, marginBottom: 18 }}>
        Your <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>{item.name.toLowerCase()}</Text> ran the week.
      </Text>
      <View style={{ aspectRatio: 4 / 5, borderRadius: 18, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' }}>
        {item.photoUri && <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 14 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: 'rgba(245,241,234,0.7)', letterSpacing: 1 }}>WORN {daysWorn} / 7 DAYS</Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 10, color: 'rgba(245,241,234,0.7)', letterSpacing: 1 }}>{Math.round((daysWorn / 7) * 100)}% OF FITS</Text>
      </View>
      <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: 'rgba(245,241,234,0.5)', marginTop: 8, fontStyle: 'italic' }}>iconic. unhinged. proud of you.</Text>
    </View>
  );
}
