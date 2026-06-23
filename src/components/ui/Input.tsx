/**
 * Campo de texto com rótulo visível, texto de ajuda e erro abaixo do campo.
 * Segue o design system: altura >= 48, fonte 16 (evita zoom no iOS), foco visível.
 */
import { forwardRef, useState } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';
import { Theme } from '@/constants/theme';

interface InputProps extends TextInputProps {
  label: string;
  error?: string;
  helperText?: string;
  /** Marca o campo como obrigatório (exibe asterisco). */
  required?: boolean;
}

export const Input = forwardRef<TextInput, InputProps>(function Input(
  { label, error, helperText, required, ...rest },
  ref,
) {
  const [focused, setFocused] = useState(false);

  const borderClass = error
    ? 'border-error'
    : focused
      ? 'border-primary'
      : 'border-border';

  return (
    <View className="w-full">
      <Text className="mb-xs font-sans-medium text-sm text-text-primary">
        {label}
        {required ? <Text className="text-error"> *</Text> : null}
      </Text>

      <TextInput
        ref={ref}
        placeholderTextColor={Theme.colors.textSecondary}
        onFocus={(e) => {
          setFocused(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          rest.onBlur?.(e);
        }}
        className={`min-h-12 rounded-md border bg-surface px-md py-sm font-sans text-base text-text-primary ${borderClass}`}
        {...rest}
      />

      {error ? (
        <Text className="mt-xs font-sans text-sm text-error" accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="mt-xs font-sans text-sm text-text-secondary">{helperText}</Text>
      ) : null}
    </View>
  );
});
