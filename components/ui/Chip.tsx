// components/ui/Chip.tsx
import { TouchableOpacity, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';

interface ChipProps {
  active?: boolean;
  onPress?: () => void;
  children: string;
  accent?: string;
  size?: 'sm' | 'md';
}

export function Chip({ active, onPress, children, accent = PALETTE.ink, size = 'md' }: ChipProps) {
  const paddingH = size === 'sm' ? 12 : 16;
  const paddingV = size === 'sm' ? 6 : 9;
  const fontSize = size === 'sm' ? 12 : 13;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={{
        paddingHorizontal: paddingH,
        paddingVertical: paddingV,
        borderRadius: 100,
        borderWidth: 1,
        borderColor: active ? accent : PALETTE.ink15,
        backgroundColor: active ? accent : 'transparent',
      }}
    >
      <Text style={{
        fontFamily: FONTS.bodyMedium,
        fontSize,
        color: active ? PALETTE.cream : PALETTE.ink,
        letterSpacing: 0.1,
      }}>
        {children}
      </Text>
    </TouchableOpacity>
  );
}
