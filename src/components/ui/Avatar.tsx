/**
 * Avatar com imagem (expo-image) e fallback de iniciais.
 */
import { Image } from 'expo-image';
import { Text, View } from 'react-native';

interface AvatarProps {
  uri?: string;
  /** Iniciais exibidas quando não há imagem. */
  initials?: string;
  size?: number;
}

export function Avatar({ uri, initials = '?', size = 48 }: AvatarProps) {
  const dimension = { width: size, height: size, borderRadius: size / 2 };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={dimension}
        contentFit="cover"
        transition={200}
        accessibilityLabel="Avatar"
      />
    );
  }

  return (
    <View
      className="items-center justify-center bg-primary/15"
      style={dimension}
    >
      <Text className="font-heading text-primary" style={{ fontSize: size * 0.36 }}>
        {initials}
      </Text>
    </View>
  );
}
