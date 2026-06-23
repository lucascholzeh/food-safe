/**
 * BottomSheet reutilizável com animação dividida:
 *  - o fundo escuro (scrim) faz FADE de opacidade — aparece "tudo de uma vez",
 *    em vez de subir junto com o card;
 *  - o card desliza de baixo para cima (translateY).
 *
 * Usa Modal com `animationType="none"` (a animação nativa de slide é substituída
 * pela nossa) e mantém o conteúdo montado durante a saída, para o card terminar
 * de descer antes de desmontar.
 *
 * Mesma sensação do EstablishmentSheet/ReviewBottomSheet, num único lugar.
 */
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface BottomSheetModalProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

/** Distância que o card percorre ao deslizar (px). */
const SLIDE_DISTANCE = 320;

export function BottomSheetModal({ visible, onClose, children }: BottomSheetModalProps) {
  const insets = useSafeAreaInsets();

  // Mantém o card montado durante a animação de SAÍDA.
  const [mounted, setMounted] = useState(visible);

  const fade = useRef(new Animated.Value(0)).current; // scrim (opacidade)
  const slide = useRef(new Animated.Value(SLIDE_DISTANCE)).current; // card (translateY)

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(slide, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(fade, { toValue: 0, duration: 180, useNativeDriver: true }),
        Animated.timing(slide, {
          toValue: SLIDE_DISTANCE,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, fade, slide]);

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        {/* Scrim — só faz fade (não desliza). Toque fora fecha. */}
        <Animated.View style={{ ...ABSOLUTE_FILL, opacity: fade }}>
          <Pressable className="flex-1 bg-black/50" onPress={onClose} />
        </Animated.View>

        {/* Card — desliza de baixo para cima. */}
        <Animated.View
          style={{ transform: [{ translateY: slide }] }}
          className="rounded-t-lg bg-surface p-lg"
          pointerEvents="box-none"
        >
          <View style={{ paddingBottom: insets.bottom + 16 }}>
            {/* Grabber */}
            <View className="mb-md self-center h-1 w-12 rounded-full bg-border" />
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const ABSOLUTE_FILL = {
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};
