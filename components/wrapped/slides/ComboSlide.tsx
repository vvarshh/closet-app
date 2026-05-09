import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function ComboSlide({ stats }: { stats: WrappedStats }) {
  if (!stats.topCombo) return <View style={{ alignItems: 'center' }}><Text style={{ fontFamily: FONTS.displayItalic, fontSize: 28, color: PALETTE.cream }}>No repeated combo yet.</Text></View>;
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>YOUR GO-TO</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 32, color: PALETTE.cream, lineHeight: 34, letterSpacing: -1, marginBottom: 20 }}>
        The combo you couldn't <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>quit.</Text>
      </Text>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {stats.topCombo.items.slice(0, 3).map((it, i) => (
          <View key={i} style={{ flex: 1 }}>
            <View style={{ aspectRatio: 3 / 4, borderRadius: 10, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)' }}>
              {it.photoUri && <Image source={{ uri: it.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
            </View>
            <Text style={{ fontFamily: FONTS.body, fontSize: 10, marginTop: 6, textAlign: 'center', color: 'rgba(245,241,234,0.7)' }}>{it.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
