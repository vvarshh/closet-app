// components/log/VibeSection.tsx
import { View, Text, ScrollView } from 'react-native';
import { Chip } from '@/components/ui/Chip';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Vibe } from '@/lib/types';

const VIBES: Vibe[] = ['casual', 'dressy', 'gym', 'lazy', 'experimental'];

export function VibeSection({ value, onChange }: { value: Vibe; onChange: (v: Vibe) => void }) {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 24 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>
          What's the vibe?
        </Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>
          01 / 03
        </Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {VIBES.map(v => (
          <Chip key={v} active={value === v} onPress={() => onChange(v)} accent={PALETTE.terracotta}>
            {v}
          </Chip>
        ))}
      </ScrollView>
    </View>
  );
}
