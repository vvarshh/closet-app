import { View, Text } from 'react-native';
import { PALETTE } from '@/constants/theme';
export default function DiaryScreen() {
  return <View style={{ flex: 1, backgroundColor: PALETTE.cream, alignItems: 'center', justifyContent: 'center' }}><Text>Diary</Text></View>;
}
