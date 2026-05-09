import { useState } from 'react';
import { View, TouchableOpacity } from 'react-native';
import { PALETTE } from '@/constants/theme';
import { CoverSlide } from './slides/CoverSlide';
import { LoggedSlide } from './slides/LoggedSlide';
import { MostWornSlide } from './slides/MostWornSlide';
import { VibeSlide } from './slides/VibeSlide';
import { ComboSlide } from './slides/ComboSlide';
import { UnderusedSlide } from './slides/UnderusedSlide';
import { InsightSlide } from './slides/InsightSlide';
import type { WrappedStats } from '@/lib/types';

const SLIDE_COUNT = 7;

export function WrappedStories({ stats }: { stats: WrappedStats }) {
  const [slide, setSlide] = useState(0);
  const go = (delta: number) => { const n = slide + delta; if (n >= 0 && n < SLIDE_COUNT) setSlide(n); };

  const slides = [
    <CoverSlide key="cover" stats={stats} />,
    <LoggedSlide key="logged" stats={stats} />,
    <MostWornSlide key="mostWorn" stats={stats} />,
    <VibeSlide key="vibe" stats={stats} />,
    <ComboSlide key="combo" stats={stats} />,
    <UnderusedSlide key="underused" stats={stats} />,
    <InsightSlide key="insight" stats={stats} />,
  ];

  return (
    <View style={{ flex: 1, backgroundColor: PALETTE.ink }}>
      {/* progress bars */}
      <View style={{ flexDirection: 'row', gap: 4, position: 'absolute', top: 56, left: 16, right: 16, zIndex: 30 }}>
        {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
          <View key={i} style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: i <= slide ? PALETTE.cream : 'rgba(255,255,255,0.2)' }} />
        ))}
      </View>

      {/* content */}
      <View style={{ flex: 1, padding: 28, paddingTop: 90, justifyContent: 'center' }}>
        {slides[slide]}
      </View>

      {/* tap zones */}
      <TouchableOpacity onPress={() => go(-1)} style={{ position: 'absolute', top: 80, left: 0, bottom: 0, width: '30%' }} accessibilityLabel="Previous slide" accessibilityRole="button" />
      <TouchableOpacity onPress={() => go(1)} style={{ position: 'absolute', top: 80, right: 0, bottom: 0, width: '70%' }} accessibilityLabel="Next slide" accessibilityRole="button" />
    </View>
  );
}
