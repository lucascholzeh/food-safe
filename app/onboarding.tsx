import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Theme } from '@/constants/theme';
import { preferences } from '@/services/storage.service';

/**
 * Tela de boas-vindas (primeira vez). Marca o onboarding como concluído e
 * encaminha ao login.
 */
export default function OnboardingScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const handleStart = async () => {
    await preferences.saveOnboardingCompleted();
    router.replace('/(auth)/login');
  };

  return (
    <View
      className="flex-1 items-center justify-center bg-background px-xl"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom + 24 }}
    >
      <View className="flex-1 items-center justify-center gap-md">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-primary/10">
          <MaterialCommunityIcons name="leaf" size={52} color={Theme.colors.primary} />
        </View>
        <Text className="text-center font-heading-bold text-2xl text-text-primary">
          Bem-vindo ao FoodSafe
        </Text>
        <Text className="text-center font-sans text-base text-text-secondary">
          Encontre restaurantes, bares e cafés com opções sem glúten, sem lactose,
          sem leite e veganas perto de você.
        </Text>
      </View>

      <Button label="Começar" onPress={handleStart} />
    </View>
  );
}
