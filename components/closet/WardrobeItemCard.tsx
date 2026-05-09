import { memo } from 'react';
import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WardrobeItem } from '@/lib/types';

export const WardrobeItemCard = memo(function WardrobeItemCard({ item }: { item: WardrobeItem }) {
  const isUnderused = item.wearCount < 5;
  return (
    <View style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: PALETTE.paper, borderWidth: 1, borderColor: PALETTE.ink08 }}>
      <View style={{ aspectRatio: 4 / 5, backgroundColor: PALETTE.creamDeep }}>
        {item.photoUri
          ? <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          : <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, letterSpacing: 1.5, color: PALETTE.ink40, textTransform: 'uppercase' }}>{item.category}</Text>
            </View>
        }
      </View>
      <View style={{ padding: 10 }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 12, color: PALETTE.ink, lineHeight: 16 }}>{item.name}</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase' }}>{item.category}</Text>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 8, color: isUnderused ? PALETTE.terracotta : PALETTE.ink40, letterSpacing: 1 }}>×{item.wearCount}</Text>
        </View>
      </View>
    </View>
  );
});
