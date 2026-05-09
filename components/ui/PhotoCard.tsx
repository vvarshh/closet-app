// components/ui/PhotoCard.tsx
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { PALETTE, FONTS } from '@/constants/theme';

interface PhotoCardProps {
  photoUri?: string | null;
  onPhotoChange: (uri: string) => void;
  aspectRatio?: number;
  borderRadius?: number;
}

async function saveImageLocally(uri: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}closet-photos/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const ext = uri.split('.').pop()?.toLowerCase() ?? 'jpg';
  const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;
  const dest = `${dir}${filename}`;
  await FileSystem.copyAsync({ from: uri, to: dest });
  return dest;
}

export function PhotoCard({
  photoUri,
  onPhotoChange,
  aspectRatio = 4 / 5,
  borderRadius = 20,
}: PhotoCardProps) {
  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      const saved = await saveImageLocally(result.assets[0].uri);
      onPhotoChange(saved);
    }
  }

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      const saved = await saveImageLocally(result.assets[0].uri);
      onPhotoChange(saved);
    }
  }

  return (
    <View style={{
      aspectRatio,
      borderRadius,
      overflow: 'hidden',
      backgroundColor: PALETTE.creamDeep,
      borderWidth: 1,
      borderColor: PALETTE.ink08,
    }}>
      {photoUri ? (
        <Image
          source={{ uri: photoUri }}
          style={StyleSheet.absoluteFillObject}
          resizeMode="cover"
        />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{
            fontFamily: FONTS.mono,
            fontSize: 9,
            letterSpacing: 1.5,
            color: PALETTE.ink40,
            textTransform: 'uppercase',
          }}>
            tap to add photo
          </Text>
        </View>
      )}
      <View style={{
        position: 'absolute',
        bottom: 16,
        left: 16,
        right: 16,
        flexDirection: 'row',
        gap: 8,
      }}>
        <TouchableOpacity
          onPress={takePhoto}
          style={{
            flex: 1,
            padding: 12,
            backgroundColor: 'rgba(26,26,26,0.85)',
            borderRadius: 12,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.cream }}>
            Camera
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={pickImage}
          style={{
            flex: 1,
            padding: 12,
            backgroundColor: 'rgba(255,255,255,0.85)',
            borderRadius: 12,
            alignItems: 'center',
          }}
        >
          <Text style={{ fontFamily: FONTS.bodyMedium, fontSize: 13, color: PALETTE.ink }}>
            Upload
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
