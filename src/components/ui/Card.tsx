/**
 * Card de superfície. Pressionável (com feedback) quando `onPress` é fornecido.
 */
import { Platform, Pressable, View, type ViewProps } from 'react-native';

interface CardProps extends ViewProps {
  onPress?: () => void;
  children: React.ReactNode;
}

const SHADOW = Platform.select({
  ios: 'shadow-sm',
  android: '',
  default: '',
});

export function Card({ onPress, children, className, ...rest }: CardProps) {
  const base = `rounded-lg bg-surface p-md ${SHADOW ?? ''} ${className ?? ''}`;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        android_ripple={{ color: 'rgba(0,0,0,0.06)' }}
        className={`${base} active:opacity-90`}
        style={Platform.OS === 'android' ? { elevation: 2 } : undefined}
        accessibilityRole="button"
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View
      className={base}
      style={Platform.OS === 'android' ? { elevation: 2 } : undefined}
      {...rest}
    >
      {children}
    </View>
  );
}
