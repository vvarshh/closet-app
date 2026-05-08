// components/log/ItemsSection.tsx
import { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Image } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { getAllWardrobeItems } from '@/lib/repositories/wardrobe';
import type { WardrobeItem } from '@/lib/types';

export interface SelectedItem {
  id: string;
  name: string;
  category: string;
  photoUri: string | null;
}

interface ItemsSectionProps {
  selected: SelectedItem[];
  onChange: (items: SelectedItem[]) => void;
}

export function ItemsSection({ selected, onChange }: ItemsSectionProps) {
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>([]);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => { getAllWardrobeItems().then(setWardrobe); }, []);

  const remove = (id: string) => onChange(selected.filter(i => i.id !== id));
  const add = (item: WardrobeItem) => {
    if (!selected.find(s => s.id === item.id)) {
      onChange([...selected, { id: item.id, name: item.name, category: item.category, photoUri: item.photoUri }]);
    }
    setShowPicker(false);
  };

  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 18, color: PALETTE.ink }}>
          What are you wearing?
        </Text>
        <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1 }}>
          02 / 03
        </Text>
      </View>

      <View style={{ gap: 8 }}>
        {selected.map(item => (
          <View key={item.id} style={{
            flexDirection: 'row', alignItems: 'center', gap: 12,
            padding: 10, backgroundColor: PALETTE.paper, borderRadius: 12,
            borderWidth: 1, borderColor: PALETTE.ink08,
          }}>
            <View style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden', backgroundColor: PALETTE.creamDeep }}>
              {item.photoUri && (
                <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>{item.name}</Text>
              <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase', marginTop: 2 }}>
                {item.category}
              </Text>
            </View>
            <TouchableOpacity onPress={() => remove(item.id)} style={{ padding: 4 }}>
              <Text style={{ fontSize: 20, color: PALETTE.ink40, lineHeight: 22 }}>×</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          onPress={() => setShowPicker(true)}
          style={{
            padding: 10, borderRadius: 12,
            borderWidth: 1, borderColor: PALETTE.ink15,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 12, color: PALETTE.ink60 }}>
            + Add from closet
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showPicker} animationType="slide" transparent onRequestClose={() => setShowPicker(false)}>
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(26,26,26,0.4)', justifyContent: 'flex-end' }}
          activeOpacity={1}
          onPress={() => setShowPicker(false)}
        >
          <View
            style={{ backgroundColor: PALETTE.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '60%' }}
            onStartShouldSetResponder={() => true}
          >
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 20, color: PALETTE.ink, marginBottom: 16 }}>
              Pick an item
            </Text>
            <ScrollView>
              {wardrobe.length === 0 ? (
                <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.ink40, textAlign: 'center', paddingVertical: 32 }}>
                  No items yet — add some in Closet first.
                </Text>
              ) : (
                wardrobe.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => add(item)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: PALETTE.ink08 }}
                  >
                    <View style={{ width: 40, height: 40, borderRadius: 8, backgroundColor: PALETTE.creamDeep, overflow: 'hidden' }}>
                      {item.photoUri && (
                        <Image source={{ uri: item.photoUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                      )}
                    </View>
                    <View>
                      <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 14, color: PALETTE.ink }}>{item.name}</Text>
                      <Text style={{ fontFamily: FONTS.mono, fontSize: 9, color: PALETTE.ink40, letterSpacing: 1, textTransform: 'uppercase' }}>
                        {item.category} · ×{item.wearCount}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
