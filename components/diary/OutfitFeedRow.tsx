import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Outfit } from '@/lib/types';

export function OutfitFeedRow({ outfit }: { outfit: Outfit }) {
  const date = new Date(outfit.date.substring(0, 10) + 'T12:00:00');
  const dayNum = date.getDate();
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  return (
    <View style={{ flexDirection: 'row', gap: 12, backgroundColor: PALETTE.paper, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      <View style={{ width: 80, aspectRatio: 4 / 5, borderRadius: 8, overflow: 'hidden', backgroundColor: PALETTE.creamDeep }}>
        {outfit.photoUri && <Image source={{ uri: outfit.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
      </View>
      <View style={{ flex: 1, justifyContent: 'space-between', paddingVertical: 2 }}>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
            <Text style={{ fontFamily: FONTS.display, fontSize: 20, color: PALETTE.ink }}>{dayNum}</Text>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>{dayName}</Text>
          </View>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 14, color: PALETTE.terracotta, marginTop: 2 }}>{outfit.vibe}</Text>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink60, letterSpacing: 0.5 }}>{outfit.items.length} items</Text>
          <View style={{ flexDirection: 'row', gap: 2 }}>
            {[1,2,3,4,5].map(n => (
              <View key={n} style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: n <= outfit.confidence ? PALETTE.sage : PALETTE.ink15 }} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
