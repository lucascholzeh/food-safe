/**
 * Estrelas de avaliação (somente leitura ou interativa).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';
import { formatRating } from '@/utils/formatters';

interface RatingStarsProps {
  rating: number;
  size?: number;
  /** Exibe o valor numérico ao lado das estrelas. */
  showValue?: boolean;
  /** Quando fornecido, as estrelas viram seletor (1..5). */
  onRate?: (value: number) => void;
}

const STAR_COLOR = Theme.colors.secondary;

export function RatingStars({ rating, size = 16, showValue = false, onRate }: RatingStarsProps) {
  const interactive = !!onRate;

  return (
    <View className="flex-row items-center gap-xs" accessibilityRole={interactive ? 'adjustable' : 'image'}>
      <View className="flex-row">
        {Array.from({ length: 5 }, (_, i) => {
          const index = i + 1;
          const name =
            rating >= index ? 'star' : rating >= index - 0.5 ? 'star-half-full' : 'star-outline';

          const star = (
            <MaterialCommunityIcons name={name} size={size} color={STAR_COLOR} />
          );

          return interactive ? (
            <Pressable
              key={index}
              onPress={() => onRate(index)}
              hitSlop={6}
              accessibilityLabel={`${index} estrela${index > 1 ? 's' : ''}`}
            >
              {star}
            </Pressable>
          ) : (
            <View key={index}>{star}</View>
          );
        })}
      </View>
      {showValue ? (
        <Text className="font-sans-medium text-sm text-text-secondary">{formatRating(rating)}</Text>
      ) : null}
    </View>
  );
}
