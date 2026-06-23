/**
 * Indicador de carregamento centralizado.
 */
import { ActivityIndicator, Text, View } from 'react-native';
import { Theme } from '@/constants/theme';

interface LoadingSpinnerProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingSpinner({ message, fullScreen = true }: LoadingSpinnerProps) {
  return (
    <View className={`items-center justify-center gap-sm ${fullScreen ? 'flex-1 bg-background' : 'py-lg'}`}>
      <ActivityIndicator size="large" color={Theme.colors.primary} />
      {message ? <Text className="font-sans text-sm text-text-secondary">{message}</Text> : null}
    </View>
  );
}
