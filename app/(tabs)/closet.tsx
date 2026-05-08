import { View, Text } from 'react-native';
import { PALETTE } from '@/constants/theme';
export default function ClosetScreen() {
  return <View style={{ flex: 1, backgroundColor: PALETTE.cream, alignItems: 'center', justifyContent: 'center' }}><Text>Closet</Text></View>;
}
