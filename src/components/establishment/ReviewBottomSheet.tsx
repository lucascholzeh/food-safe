import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RatingStars } from '@/components/establishment/RatingStars';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';
import { useSubmitReview } from '@/hooks/useReviews';
import { reviewSchema } from '@/utils/validators';

interface ReviewBottomSheetProps {
  establishmentId: string;
  visible: boolean;
  onClose: () => void;
}

export function ReviewBottomSheet({ establishmentId, visible, onClose }: ReviewBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(300)).current;
  const { mutate: submitReview, isPending } = useSubmitReview();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [ratingError, setRatingError] = useState('');

  useEffect(() => {
    if (visible) {
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 65,
        friction: 11,
      }).start();
    } else {
      Animated.timing(slideAnim, {
        toValue: 300,
        duration: 220,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, slideAnim]);

  function handleClose() {
    Keyboard.dismiss();
    onClose();
    setRating(0);
    setComment('');
    setRatingError('');
  }

  function handleSubmit() {
    const result = reviewSchema.safeParse({ rating, comment: comment.trim() || undefined });
    if (!result.success) {
      const ratingIssue = result.error.issues.find((i) => i.path[0] === 'rating');
      setRatingError(ratingIssue?.message ?? 'Avaliação inválida');
      return;
    }
    setRatingError('');
    submitReview(
      { establishmentId, rating: result.data.rating, comment: result.data.comment },
      { onSuccess: handleClose },
    );
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-end"
      >
        <Pressable className="absolute inset-0 bg-black/50" onPress={handleClose} />
        <Animated.View
          style={{ transform: [{ translateY: slideAnim }] }}
          className="rounded-t-2xl bg-surface px-lg pt-md"
          pointerEvents="box-none"
        >
          {/* Grabber */}
          <View className="mb-md self-center h-1 w-12 rounded-full bg-border" />

          <Text className="mb-lg font-heading text-xl text-text-primary">Avaliar estabelecimento</Text>

          {/* Seletor de estrelas */}
          <View className="mb-sm items-center">
            <RatingStars rating={rating} size={40} onRate={(v) => { setRating(v); setRatingError(''); }} />
            {ratingError ? (
              <Text className="mt-xs font-sans text-xs text-red-500">{ratingError}</Text>
            ) : null}
          </View>

          {/* Campo de comentário */}
          <TextInput
            className="mt-md min-h-[96px] rounded-md border border-border bg-background p-md font-sans text-base text-text-primary"
            placeholder="Deixe um comentário (opcional)…"
            placeholderTextColor={Theme.colors.textSecondary}
            multiline
            textAlignVertical="top"
            maxLength={500}
            value={comment}
            onChangeText={setComment}
          />
          <Text className="mt-xs self-end font-sans text-xs text-text-secondary">
            {comment.length}/500
          </Text>

          {/* Botões */}
          <View className="mt-lg gap-sm" style={{ paddingBottom: insets.bottom + 16 }}>
            <Button
              label={isPending ? 'Enviando…' : 'Enviar avaliação'}
              onPress={handleSubmit}
              disabled={isPending}
            />
            <Button label="Cancelar" variant="outline" onPress={handleClose} disabled={isPending} />
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
