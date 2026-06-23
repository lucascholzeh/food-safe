/**
 * Badge / pill genérico. Aceita uma cor base e renderiza fundo suave + texto colorido.
 */
import { Text, View } from 'react-native';

interface BadgeProps {
  label: string;
  /** Cor base (hex). O fundo usa a mesma cor com baixa opacidade. */
  color?: string;
  icon?: React.ReactNode;
}

export function Badge({ label, color = '#2D9B6F', icon }: BadgeProps) {
  return (
    <View
      className="flex-row items-center gap-xs rounded-full px-sm py-xs"
      style={{ backgroundColor: `${color}1F` }} // ~12% alpha
    >
      {icon}
      <Text className="font-sans-medium text-xs" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
