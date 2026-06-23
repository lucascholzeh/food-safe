/**
 * BottomSheet com resumo do estabelecimento (acionado ao tocar num pin/marker).
 *
 * Animação dividida (igual ao ReviewBottomSheet): o fundo escuro (scrim) faz
 * FADE de opacidade — aparece "tudo de uma vez" em vez de subir junto — e só o
 * card desliza de baixo para cima. O Modal usa `animationType="none"` para não
 * sobrepor a animação nativa de slide à nossa.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Animated, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DietaryBadgeRow } from '@/components/establishment/DietaryBadge';
import { RatingStars } from '@/components/establishment/RatingStars';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';
import type { Establishment } from '@/models/Establishment';
import type { GeoLocation } from '@/types/establishment.types';

interface EstablishmentSheetProps {
  establishment: Establishment | null;
  userLocation: GeoLocation;
  onClose: () => void;
  onSeeDetails: (id: string) => void;
}

const PLACEHOLDER = require('../../../assets/icon.png');

/** Distância que o card percorre ao deslizar (px). */
const SLIDE_DISTANCE = 320;

export function EstablishmentSheet({
  establishment,
  userLocation,
  onClose,
  onSeeDetails,
}: EstablishmentSheetProps) {
  const insets = useSafeAreaInsets();

  // Mantém o último estabelecimento durante a animação de SAÍDA, para o
  // conteúdo não sumir antes do card terminar de descer.
  const [shown, setShown] = useState<Establishment | null>(establishment);
  const open = !!establishment;

  const fade = useRef(new Animated.Value(0)).current; // scrim (opacidade)
  const slide = useRef(new Animated.Value(SLIDE_DISTANCE)).current; // card (translateY)

  useEffect(() => {
    if (open) {
      setShown(establishment);
      // Entrada: scrim aparece (fade) + card sobe.
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.spring(slide, {
          toValue: 0,
          tension: 65,
          friction: 11,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Saída: scrim some (fade) + card desce; só desmonta ao terminar.
      Animated.parallel([
        Animated.timing(fade, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(slide, {
          toValue: SLIDE_DISTANCE,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) setShown(null);
      });
    }
  }, [open, establishment, fade, slide]);

  const visible = open || shown !== null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        {/* Scrim — só faz fade (não desliza). Toque fora fecha. */}
        <Animated.View style={{ ...StyleSheetAbsoluteFill, opacity: fade }}>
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

            {shown ? (
              <>
                <View className="flex-row gap-md">
                  <Image
                    source={shown.imageUrl ? { uri: shown.imageUrl } : PLACEHOLDER}
                    placeholder={PLACEHOLDER}
                    style={{ width: 80, height: 80, borderRadius: Theme.borderRadius.md }}
                    contentFit="cover"
                    transition={150}
                  />
                  <View className="flex-1">
                    <Text className="font-heading text-lg text-text-primary" numberOfLines={1}>
                      {shown.name}
                    </Text>
                    <Text className="font-sans text-xs text-text-secondary">
                      {shown.typeLabel}
                    </Text>
                    <View className="mt-xs flex-row items-center gap-sm">
                      <RatingStars rating={shown.rating} size={14} showValue />
                      <View className="flex-row items-center gap-xs">
                        <MaterialCommunityIcons
                          name="map-marker-outline"
                          size={13}
                          color={Theme.colors.textSecondary}
                        />
                        <Text className="font-sans text-xs text-text-secondary">
                          {shown.formattedDistanceTo(userLocation)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View className="mt-md flex-row flex-wrap gap-xs">
                  <DietaryBadgeRow options={shown.dietaryOptions} />
                </View>

                <View className="mt-lg">
                  <Button
                    label="Ver detalhes"
                    onPress={() => onSeeDetails(shown.id)}
                    leftIcon={
                      <MaterialCommunityIcons name="arrow-right" size={18} color={Theme.colors.white} />
                    }
                  />
                </View>
              </>
            ) : null}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

/** Preenche todo o container (evita importar StyleSheet só para isto). */
const StyleSheetAbsoluteFill = {
  position: 'absolute' as const,
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
};
