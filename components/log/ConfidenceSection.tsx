// components/log/ConfidenceSection.tsx
import { View, Text, TouchableOpacity } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

const LABELS: Record<number, string> = {
  5: 'unstoppable', 4: 'pretty good', 3: 'fine', 2: 'meh', 1: 'rough',
};

export function ConfidenceSection({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>
          Feeling it?
        </Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>
          03 / 03
        </Text>
      </View>
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'space-between' }}>
        {[1, 2, 3, 4, 5].map(n => (
          <TouchableOpacity
            key={n}
            onPress={() => onChange(n)}
            style={{
              flex: 1, aspectRatio: 1, maxWidth: 56,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: value >= n ? PALETTE.sage : PALETTE.ink15,
              backgroundColor: value >= n ? PALETTE.sage : 'transparent',
              alignItems: 'center', justifyContent: 'center',
            }}
          >
            <Text style={{
              fontFamily: FONTS.displayItalic, fontSize: 18,
              color: value >= n ? PALETTE.cream : PALETTE.ink40,
            }}>
              {n}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={{ fontFamily: FONTS.body, fontSize: 11, color: PALETTE.ink40, marginTop: 8, textAlign: 'center' }}>
        {LABELS[value]}
      </Text>
    </View>
  );
}
