import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { CalendarGrid } from '@/components/diary/CalendarGrid';
import { OutfitFeedRow } from '@/components/diary/OutfitFeedRow';
import { getOutfitsByMonth } from '@/lib/repositories/outfits';
import type { Outfit } from '@/lib/types';

export default function DiaryScreen() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [outfits, setOutfits] = useState<Outfit[]>([]);

  useEffect(() => { getOutfitsByMonth(year, month).then(setOutfits); }, [year, month]);

  const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long' });

  function prevMonth() { month === 0 ? (setYear(y => y - 1), setMonth(11)) : setMonth(m => m - 1); }
  function nextMonth() { month === 11 ? (setYear(y => y + 1), setMonth(0)) : setMonth(m => m + 1); }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>{monthName} {year} · {outfits.length} entries</Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            The <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>diary.</Text>
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, marginBottom: 16 }}>
          <TouchableOpacity onPress={prevMonth} accessibilityLabel="Previous month" accessibilityRole="button">
            <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink40 }}>← prev</Text>
          </TouchableOpacity>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink }}>{monthName}</Text>
          <TouchableOpacity onPress={nextMonth} accessibilityLabel="Next month" accessibilityRole="button">
            <Text style={{ fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink40 }}>next →</Text>
          </TouchableOpacity>
        </View>

        <CalendarGrid year={year} month={month} outfits={outfits} />

        <View style={{ paddingHorizontal: 24 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1.5, textTransform: 'uppercase', marginBottom: 12 }}>── Recent</Text>
          <View style={{ gap: 12 }}>
            {outfits.length === 0
              ? <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink40, textAlign: 'center', paddingVertical: 40 }}>No outfits logged yet.</Text>
              : outfits.map(o => <OutfitFeedRow key={o.id} outfit={o} />)
            }
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
