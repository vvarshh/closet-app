// app/(tabs)/index.tsx
import { View, Text } from 'react-native';
import { PALETTE } from '@/constants/theme';
export default function LogScreen() {
  return <View style={{ flex: 1, backgroundColor: PALETTE.cream, alignItems: 'center', justifyContent: 'center' }}><Text>Log</Text></View>;
}
