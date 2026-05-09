import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { PALETTE, FONTS } from '@/constants/theme';
import { PhotoCard } from '@/components/ui/PhotoCard';
import { Chip } from '@/components/ui/Chip';
import { createWardrobeItem } from '@/lib/repositories/wardrobe';
import type { Category } from '@/lib/types';

const CATEGORIES: Category[] = ['Top', 'Bottom', 'Shoes', 'Outer', 'Accessory'];

export function AddItemSheet({ onClose, onAdded }: { onClose: () => void; onAdded: () => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Top');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createWardrobeItem(name.trim(), category, photoUri);
      onAdded();
      onClose();
    } catch (e) {
      console.error('Failed to add wardrobe item:', e);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(26,26,26,0.4)', justifyContent: 'flex-end' }} activeOpacity={1} onPress={onClose}>
        <View style={{ backgroundColor: PALETTE.cream, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24 }} onStartShouldSetResponder={() => true}>
          <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 24, color: PALETTE.ink, marginBottom: 20 }}>Add to closet</Text>
          <PhotoCard photoUri={photoUri} onPhotoChange={(uri: string) => setPhotoUri(uri)} aspectRatio={1} borderRadius={14} />
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Item name…"
            placeholderTextColor={PALETTE.ink40}
            style={{ marginTop: 16, padding: 12, backgroundColor: PALETTE.paper, borderRadius: 12, borderWidth: 1, borderColor: PALETTE.ink15, fontFamily: FONTS.body, fontSize: 15, color: PALETTE.ink }}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }} contentContainerStyle={{ gap: 8 }}>
            {CATEGORIES.map(c => <Chip key={c} size="sm" active={category === c} onPress={() => setCategory(c)}>{c}</Chip>)}
          </ScrollView>
          <TouchableOpacity onPress={save} disabled={saving || !name.trim()} style={{ marginTop: 20, padding: 14, backgroundColor: PALETTE.ink, borderRadius: 12, alignItems: 'center', opacity: (saving || !name.trim()) ? 0.5 : 1 }}>
            <Text style={{ fontFamily: FONTS.displayItalic, fontSize: 16, color: PALETTE.cream }}>{saving ? 'Adding…' : 'Add item →'}</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}
