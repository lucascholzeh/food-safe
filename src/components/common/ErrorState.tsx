/**
 * Estado de erro com mensagem e ação de retry (design system: `error-recovery`).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Algo deu errado',
  message = 'Não foi possível carregar os dados. Tente novamente.',
  onRetry,
}: ErrorStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-sm bg-background px-xl py-xxl">
      <View className="mb-sm h-20 w-20 items-center justify-center rounded-full bg-error/10">
        <MaterialCommunityIcons name="wifi-off" size={40} color={Theme.colors.error} />
      </View>
      <Text className="text-center font-heading text-lg text-text-primary">{title}</Text>
      <Text className="text-center font-sans text-sm text-text-secondary">{message}</Text>
      {onRetry ? (
        <View className="mt-md w-full max-w-xs">
          <Button label="Tentar novamente" variant="outline" onPress={onRetry} />
        </View>
      ) : null}
    </View>
  );
}
