import { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, TextInput, TouchableOpacity, SafeAreaView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { Chip } from '@/components/ui/Chip';
import { WardrobeItemCard } from '@/components/closet/WardrobeItemCard';
import { AddItemSheet } from '@/components/closet/AddItemSheet';
import { getAllWardrobeItems } from '@/lib/repositories/wardrobe';
import type { WardrobeItem } from '@/lib/types';

const CATS = ['all', 'Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'] as const;

export default function ClosetScreen() {
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [filter, setFilter] = useState<typeof CATS[number]>('all');
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const load = useCallback(() => getAllWardrobeItems().then(setItems), []);
  useEffect(() => { load(); }, [load]);

  const filtered = useMemo(() => items.filter(i => {
    const matchCat = filter === 'all' || i.category === filter;
    const matchSearch = i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }), [items, filter, search]);

  const unworn30 = useMemo(() => {
    const cutoff = Date.now() - 30 * 86400000;
    return items.filter(i => !i.lastWorn || new Date(i.lastWorn).getTime() < cutoff).length;
  }, [items]);

  const pairs = useMemo(() => {
    const result: [WardrobeItem, WardrobeItem | undefined][] = [];
    for (let i = 0; i < filtered.length; i += 2) result.push([filtered[i], filtered[i + 1]]);
    return result;
  }, [filtered]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: PALETTE.cream }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: 24, paddingTop: 16 }}>
          <Text style={{ fontFamily: FONTS.mono, fontSize: 10, letterSpacing: 1.5, color: PALETTE.ink60, textTransform: 'uppercase', marginBottom: 6 }}>{items.length} items</Text>
          <Text style={{ fontFamily: FONTS.display, fontSize: 38, lineHeight: 38, color: PALETTE.ink, letterSpacing: -1 }}>
            The <Text style={{ fontFamily: FONTS.displayItalic, color: PALETTE.sage }}>closet.</Text>
          </Text>
          <View style={{ marginTop: 18, padding: 10, backgroundColor: PALETTE.paper, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: PALETTE.ink08 }}>
            <Text style={{ fontFamily: FONTS.mono, fontSize: 12, color: PALETTE.ink40 }}>⌕</Text>
            <TextInput value={search} onChangeText={setSearch} placeholder={`Search ${items.length} items…`} placeholderTextColor={PALETTE.ink40} style={{ flex: 1, fontFamily: FONTS.body, fontSize: 13, color: PALETTE.ink }} />
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingLeft: 24, paddingRight: 24 }}>
          {CATS.map(c => <Chip key={c} size="sm" active={filter === c} onPress={() => setFilter(c)}>{c}</Chip>)}
        </ScrollView>

        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 12 }}>
          {[
            { v: String(items.length), l: 'items', accent: false },
            { v: String(filtered.length), l: 'showing', accent: false },
            { v: String(unworn30), l: 'unworn 30d', accent: true },
          ].map((s, idx) => (
            <View key={idx} style={{ flex: 1, padding: 10, backgroundColor: s.accent ? PALETTE.terracotta : PALETTE.paper, borderRadius: 12, borderWidth: s.accent ? 0 : 1, borderColor: PALETTE.ink08 }}>
              <Text style={{ fontFamily: FONTS.display, fontSize: 22, color: s.accent ? PALETTE.cream : PALETTE.ink }}>{s.v}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 8, letterSpacing: 1, textTransform: 'uppercase', marginTop: 4, color: s.accent ? 'rgba(245,241,234,0.7)' : PALETTE.ink60 }}>{s.l}</Text>
            </View>
          ))}
        </View>

        <View style={{ paddingHorizontal: 24, gap: 10 }}>
          {pairs.map((pair) => (
            <View key={pair[0].id} style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}><WardrobeItemCard item={pair[0]} /></View>
              <View style={{ flex: 1 }}>{pair[1] ? <WardrobeItemCard item={pair[1]} /> : null}</View>
            </View>
          ))}
        </View>
      </ScrollView>

      <TouchableOpacity
        onPress={() => setShowAdd(true)}
        accessibilityLabel="Add item to closet"
        accessibilityRole="button"
        style={{ position: 'absolute', bottom: 96, right: 20, width: 56, height: 56, borderRadius: 28, backgroundColor: PALETTE.ink, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 }}
      >
        <Text style={{ fontSize: 28, color: PALETTE.cream, lineHeight: 32 }}>+</Text>
      </TouchableOpacity>

      {showAdd && <AddItemSheet onClose={() => setShowAdd(false)} onAdded={load} />}
    </SafeAreaView>
  );
}
