/**
 * Legenda fixa do mapa — explica o que cada cor/ícone de pin significa, para o
 * usuário entender sem precisar tocar em cima de cada marcador.
 *
 * Fica no canto inferior esquerdo (não colide com o botão de filtros, no topo,
 * nem com o de centralizar, embaixo à direita). Toca no título para abrir/fechar
 * com uma animação suave: a seta gira e o corpo desliza/desbota (altura medida).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { DIETARY_META, DIETARY_PRIORITY } from '@/constants/dietary';
import { Theme } from '@/constants/theme';

/** Um item da legenda: bolinha colorida + ícone branco + rótulo. */
function LegendItem({
  color,
  icon,
  label,
}: {
  color: string;
  icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  label: string;
}) {
  return (
    <View className="flex-row items-center gap-sm">
      <View
        className="h-5 w-5 items-center justify-center rounded-full"
        style={{ backgroundColor: color }}
      >
        <MaterialCommunityIcons name={icon} size={12} color={Theme.colors.white} />
      </View>
      <Text className="font-sans text-xs text-text-primary">{label}</Text>
    </View>
  );
}

export function MapLegend() {
  const [open, setOpen] = useState(true);
  // Altura natural do corpo, medida no 1º layout — usada para animar a abertura.
  const [bodyHeight, setBodyHeight] = useState(0);

  // 0 = fechado, 1 = aberto. Dirige altura, opacidade e rotação da seta juntas.
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: 240,
      // Altura não é suportada pelo native driver; animamos no JS thread.
      useNativeDriver: false,
    }).start();
  }, [open, progress]);

  const animatedHeight = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, bodyHeight],
  });
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '0deg'], // seta aponta p/ cima (fechado) → baixo (aberto)
  });

  return (
    <View className="absolute bottom-8 left-md" pointerEvents="box-none">
      <Pressable
        onPress={() => setOpen((v) => !v)}
        className="overflow-hidden rounded-lg bg-surface px-sm py-xs active:opacity-90"
        style={{ elevation: 4, maxWidth: 200 }}
        accessibilityRole="button"
        accessibilityLabel={open ? 'Recolher legenda' : 'Mostrar legenda das cores do mapa'}
      >
        <View className="flex-row items-center justify-between gap-sm">
          <Text className="font-sans-medium text-xs text-text-secondary">Legenda</Text>
          <Animated.View style={{ transform: [{ rotate }] }}>
            <MaterialCommunityIcons
              name="chevron-down"
              size={16}
              color={Theme.colors.textSecondary}
            />
          </Animated.View>
        </View>

        {/* Corpo animado: a altura vai de 0 até a altura medida; o conteúdo
            também desbota. Quando ainda não medimos, deixamos crescer livre. */}
        <Animated.View
          style={bodyHeight ? { height: animatedHeight, opacity: progress } : undefined}
        >
          <View
            className="gap-xs pt-xs"
            // Mede a altura natural do conteúdo uma vez (inclui o pt-xs).
            onLayout={(e) => {
              const h = e.nativeEvent.layout.height;
              if (h > 0 && h !== bodyHeight) setBodyHeight(h);
            }}
          >
            {DIETARY_PRIORITY.map((key) => {
              const meta = DIETARY_META[key];
              return (
                <LegendItem
                  key={key}
                  color={meta.color}
                  icon={meta.icon}
                  label={meta.label}
                />
              );
            })}
          </View>
        </Animated.View>
      </Pressable>
    </View>
  );
}
