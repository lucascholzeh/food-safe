import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Theme } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

/**
 * Aba exclusiva de restaurantes: ponto de entrada para cadastrar um novo
 * estabelecimento. Substitui a aba Favoritos para contas do tipo `restaurant`.
 */
export default function CadastrarScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <View className="items-center px-lg">
        <MaterialCommunityIcons name="storefront" size={56} color={Theme.colors.primary} />
        <Text className="mt-md font-heading-bold text-2xl text-text-primary">
          Cadastrar restaurante
        </Text>
        <Text className="mt-xs text-center font-sans text-sm text-text-secondary">
          {user?.restaurant?.restaurantName
            ? `Conectado como ${user.restaurant.restaurantName}.`
            : 'Adicione seu estabelecimento para que clientes encontrem suas opções.'}
        </Text>
      </View>

      <Card className="mx-lg mt-lg">
        <Text className="mb-sm font-heading text-base text-text-primary">Como funciona</Text>
        <View className="gap-sm">
          {[
            'Informe nome, endereço e contato do seu local.',
            'Marque as opções alimentares disponíveis (sem glúten, vegano…).',
            'Monte o cardápio com os pratos e suas restrições.',
          ].map((step, i) => (
            <View key={i} className="flex-row items-start gap-sm">
              <MaterialCommunityIcons
                name="check-circle"
                size={18}
                color={Theme.colors.primary}
              />
              <Text className="flex-1 font-sans text-sm text-text-secondary">{step}</Text>
            </View>
          ))}
        </View>
      </Card>

      <View className="mx-lg mt-xl">
        <Button
          label="Cadastrar novo restaurante"
          onPress={() => router.push('/establishment/register')}
          leftIcon={<MaterialCommunityIcons name="plus" size={18} color={Theme.colors.white} />}
        />
      </View>
    </ScrollView>
  );
}
