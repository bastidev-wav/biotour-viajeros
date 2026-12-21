import { Redirect } from 'expo-router';
import { View } from 'react-native';
import { Cargando } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors } from '@/theme/colors';

export default function Index() {
  const { cargando } = useAuth();

  if (cargando) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.crema }}>
        <Cargando texto="Cargando BioTour…" />
      </View>
    );
  }

  return <Redirect href="/(tabs)" />;
}
