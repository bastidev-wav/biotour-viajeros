import { Ionicons } from '@expo/vector-icons';
import { Pressable, View } from 'react-native';
import { colors } from '@/theme/colors';

export function Estrellas({
  valor,
  tamano = 16,
  onCambio,
}: {
  valor: number;
  tamano?: number;
  onCambio?: (n: number) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {[1, 2, 3, 4, 5].map((n) => {
        const lleno = n <= Math.round(valor);
        const estrella = (
          <Ionicons
            name={lleno ? 'star' : 'star-outline'}
            size={tamano}
            color={lleno ? colors.dorado : colors.textoTenue}
          />
        );
        return onCambio ? (
          <Pressable key={n} onPress={() => onCambio(n)} hitSlop={6}>
            {estrella}
          </Pressable>
        ) : (
          <View key={n}>{estrella}</View>
        );
      })}
    </View>
  );
}
