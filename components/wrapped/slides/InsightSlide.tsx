import { View, Text, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { PALETTE, FONTS } from '@/constants/theme';
import type { WrappedStats } from '@/lib/types';
export function InsightSlide({ stats }: { stats: WrappedStats }) {
  const router = useRouter();
  return (
    <View style={{ width: '100%' }}>
      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.6)', letterSpacing: 2, marginBottom: 12 }}>THE TAKEAWAY</Text>
      <Text style={{ fontFamily: FONTS.display, fontSize: 34, color: PALETTE.cream, lineHeight: 36, letterSpacing: -1.5 }}>{stats.colorInsight}</Text>
      <View style={{ marginTop: 24, padding: 16, backgroundColor: PALETTE.terracotta, borderRadius: 14 }}>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: 'rgba(245,241,234,0.7)', letterSpacing: 2, marginBottom: 6 }}>NEXT WEEK, TRY:</Text>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.cream, lineHeight: 24 }}>one outfit with the vibe you skipped.</Text>
      </View>
      <TouchableOpacity onPress={() => router.push('/(tabs)/')} style={{ marginTop: 16, padding: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 12, alignItems: 'center' }}>
        <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>log today's fit →</Text>
      </TouchableOpacity>
    </View>
  );
}
