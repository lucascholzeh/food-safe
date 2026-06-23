/**
 * Estado vazio com ícone, mensagem e CTA opcional.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';

interface EmptyStateProps {
  icon?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'silverware-fork-knife',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <View className="flex-1 items-center justify-center gap-sm bg-background px-xl py-xxl">
      <View className="mb-sm h-20 w-20 items-center justify-center rounded-full bg-primary/10">
        <MaterialCommunityIcons name={icon} size={40} color={Theme.colors.primary} />
      </View>
      <Text className="text-center font-heading text-lg text-text-primary">{title}</Text>
      {description ? (
        <Text className="text-center font-sans text-sm text-text-secondary">{description}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <View className="mt-md w-full max-w-xs">
          <Button label={actionLabel} onPress={onAction} />
        </View>
      ) : null}
    </View>
  );
}
