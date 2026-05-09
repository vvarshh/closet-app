import { useState, useEffect } from 'react';
import { View, ActivityIndicator, SafeAreaView } from 'react-native';
import { PALETTE } from '@/constants/theme';
import { WrappedStories } from '@/components/wrapped/WrappedStories';
import { computeWrappedStats } from '@/lib/repositories/wrapped';
import type { WrappedStats } from '@/lib/types';

export default function WrappedScreen() {
  const [stats, setStats] = useState<WrappedStats | null>(null);

  useEffect(() => { computeWrappedStats(0).then(setStats); }, []);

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
