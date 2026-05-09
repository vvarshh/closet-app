import { View, Text, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function UnderusedSlide({ stats }: { stats: WrappedStats }) {
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>UNDERUSED</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 30, color: PALETTE.cream, lineHeight: 32, letterSpacing: -1, marginBottom: 20 }}>
        These are <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>sad</Text> in your closet.
      </Text>
      {stats.underused.length === 0
        ? <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: 'rgba(245,241,234,0.6)' }}>You're wearing everything — amazing.</Text>
        : <View style={{ gap: 10 }}>
            {stats.underused.map((it, i) => {
              const lastWorn = it.lastWorn ? `last worn ${Math.round((Date.now() - new Date(it.lastWorn).getTime()) / 86400000)} days ago` : 'never worn';
              return (
                <View key={i} style={{ flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' }}>
                  <View style={{ width: 48, height: 48, borderRadius: 8, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.06)' }}>
                    {it.photoUri && <Image source={{ uri: it.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>{it.name}</Text>
                    <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.5)', letterSpacing: 0.5, marginTop: 2 }}>{lastWorn}</Text>
                  </View>
                  <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderWidth: 1, borderColor: PALETTE.terracotta, borderRadius: 100 }}>
                    <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 11, color: PALETTE.terracotta }}>try it</Text>
                  </View>
                </View>
              );
            })}
          </View>
      }
    </View>
  );
}
