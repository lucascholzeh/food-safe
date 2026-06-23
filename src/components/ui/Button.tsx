/**
 * Botão primitivo com variantes, estados de loading/disabled e feedback de toque.
 * Segue o design system: altura mínima 48pt, transições suaves, press state.
 */
import { ActivityIndicator, Pressable, Text, View, type PressableProps } from 'react-native';
import { Theme } from '@/constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  /** Ícone opcional renderizado antes do rótulo. */
  leftIcon?: React.ReactNode;
}

const VARIANT_CONTAINER: Record<ButtonVariant, string> = {
  primary: 'bg-primary active:bg-primary-dark',
  secondary: 'bg-secondary active:opacity-90',
  outline: 'bg-transparent border-2 border-primary active:bg-primary/10',
  ghost: 'bg-transparent active:bg-primary/10',
  danger: 'bg-error active:opacity-90',
};

const VARIANT_TEXT: Record<ButtonVariant, string> = {
  primary: 'text-white',
  secondary: 'text-white',
  outline: 'text-primary',
  ghost: 'text-primary',
  danger: 'text-white',
};

const SIZE_CONTAINER: Record<ButtonSize, string> = {
  md: 'h-12 px-md',
  lg: 'h-14 px-lg',
};

export function Button({
  label,
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = true,
  leftIcon,
  disabled,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const spinnerColor = variant === 'outline' || variant === 'ghost' ? Theme.colors.primary : Theme.colors.white;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      className={[
        'flex-row items-center justify-center rounded-md',
        SIZE_CONTAINER[size],
        VARIANT_CONTAINER[variant],
        fullWidth ? 'w-full' : 'self-start',
        isDisabled ? 'opacity-50' : '',
      ].join(' ')}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={spinnerColor} />
      ) : (
        <View className="flex-row items-center justify-center gap-sm">
          {leftIcon}
          <Text className={`font-heading text-base ${VARIANT_TEXT[variant]}`}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}
