// app/(tabs)/index.tsx
import { useState, useEffect, useRef } from 'react';
import { ScrollView, View, Text, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { PALETTE, FONTS } from '@/constants/theme';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { StreakBadge } from '@/components/log/StreakBadge';
import { VibeSection } from '@/components/log/VibeSection';
import { ItemsSection, SelectedItem } from '@/components/log/ItemsSection';
import { ConfidenceSection } from '@/components/log/ConfidenceSection';
import { createOutfit, getStreak } from '@/lib/repositories/outfits';
import type { Vibe } from '@/lib/types';

export default function LogScreen() {
  const router = useRouter();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [vibe, setVibe] = useState<Vibe>('casual');
  const [confidence, setConfidence] = useState(3);
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [streak, setStreak] = useState({ current: 0, best: 0 });
  const startRef = useRef(Date.now());

  useEffect(() => {
    getStreak().then(setStreak);
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });

  async function save() {
    setSaving(true);
    try {
      await createOutfit(vibe, confidence, items.map(i => i.id), photoUri);
      router.push('/(tabs)/diary');
    } catch (e) {
      console.error('Failed to save outfit:', e);
      Alert.alert('Could not save', 'Something went wrong. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>
            {today}
          </Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            {'Today\'s\n'}
            <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.terracotta }}>fit.</Text>
          </Text>
          <StreakBadge current={streak.current} best={streak.best} />
        </View>

        <View style={{ paddingHorizontal: 24, paddingBottom: 8 }}>
          <PhotoCard photoUri={photoUri} onPhotoChange={setPhotoUri} aspectRatio={4 / 5} borderRadius={20} />
        </View>

        <VibeSection value={vibe} onChange={setVibe} />
        <ItemsSection selected={items} onChange={setItems} />
        <ConfidenceSection value={confidence} onChange={setConfidence} />

        <View style={{ paddingHorizontal: 24, paddingTop: 32 }}>
          <TouchableOpacity
            onPress={save}
            disabled={saving}
            style={{
              padding: 16, backgroundColor: PALETTE.ink,
              borderRadius: 14, alignItems: 'center',
              opacity: saving ? 0.6 : 1,
            }}
          >
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>
              {saving ? 'Saving…' : "Save today's fit →"}
            </Text>
          </TouchableOpacity>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, textAlign: 'center', marginTop: 8, letterSpacing: 1 }}>
            ⏱ {elapsed}s{elapsed < 30 ? ' · UNDER YOUR 30s GOAL' : ''}
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
