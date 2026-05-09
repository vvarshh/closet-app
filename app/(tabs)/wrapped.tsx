import { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, SafeAreaView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { WrappedStories } from '@/components/wrapped/WrappedStories';
import { computeWrappedStats } from '@/lib/repositories/wrapped';
import type { WrappedStats } from '@/lib/types';

export default function WrappedScreen() {
  const [stats, setStats] = useState<WrappedStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    computeWrappedStats(0).then(setStats).catch(() => setError('Could not load your wrapped.'));
  }, []);

  if (error) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.ink, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: 'rgba(245,241,234,0.6)', textAlign: 'center', paddingHorizontal: 32 }}>{error}</Text>
    </SafeAreaView>
  );

  if (!stats) return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.ink, alignItems: 'center', justifyContent: 'center' }}>
      <ActivityIndicator color={PALETTE.cream} />
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.ink }}>
      <WrappedStories stats={stats} />
    </SafeAreaView>
  );
}
