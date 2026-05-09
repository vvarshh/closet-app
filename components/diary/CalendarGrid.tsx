import { memo, useMemo } from 'react';
import { View, Text } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import type { Outfit, Vibe } from '@/lib/types';

const VIBE_COLORS: Record<Vibe, string> = {
  casual: '#D4C8B5',
  dressy: '#C8654A',
  experimental: '#5A6B4A',
  gym: '#D4B574',
  lazy: '#D4A89C',
};

export const CalendarGrid = memo(function CalendarGrid({ year, month, outfits }: { year: number; month: number; outfits: Outfit[] }) {
  const today = new Date();

  const { outfitByDay, cells } = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const byDay: Record<number, Outfit> = {};
    for (const o of outfits) {
      const d = new Date(o.date.substring(0, 10) + 'T12:00:00');
      if (d.getFullYear() === year && d.getMonth() === month) byDay[d.getDate()] = o;
    }
    const c: (number | null)[] = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    return { outfitByDay: byDay, cells: c };
  }, [year, month, outfits]);

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['S','M','T','W','T','F','S'].map((d, i) => (
          <View key={`h-${d}-${i}`} style={{ width: '14.28%', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>{d}</Text>
          </View>
        ))}
        {cells.map((day, i) => {
          if (!day) return <View key={`e-${i}`} style={{ width: '14.28%', aspectRatio: 1, padding: 3 }} />;
          const outfit = outfitByDay[day];
          const isToday = today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
          return (
            <View key={day} style={{ width: '14.28%', padding: 3 }}>
              <View style={{
                aspectRatio: 1, borderRadius: 6,
                backgroundColor: outfit ? VIBE_COLORS[outfit.vibe] : 'transparent',
                borderWidth: isToday ? 2 : outfit ? 0 : 1,
                borderColor: isToday ? PALETTE.ink : PALETTE.ink15,
                borderStyle: (!outfit && !isToday) ? 'dashed' : undefined,
                alignItems: 'center', justifyContent: 'center',
              }}>
                <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: outfit ? PALETTE.cream : PALETTE.ink40 }}>{day}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
});
