import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Alert, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DietaryBadgeRow } from '@/components/establishment/DietaryBadge';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Theme } from '@/constants/theme';
import { useAuth, useLogout } from '@/hooks/useAuth';

/** Linha de estatística do perfil. */
function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1 items-center">
      <Text className="font-heading-bold text-xl text-text-primary">{value}</Text>
      <Text className="font-sans text-xs text-text-secondary">{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const logout = useLogout();

  const handleLogout = () => {
    Alert.alert('Sair', 'Deseja realmente sair da sua conta?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair',
        style: 'destructive',
        onPress: () =>
          logout.mutate(undefined, {
            onSuccess: () => router.replace('/(auth)/login'),
          }),
      },
    ]);
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <View className="items-center px-lg">
        <Avatar uri={user?.avatarUrl} initials={user?.initials ?? '?'} size={88} />
        <Text className="mt-md font-heading text-xl text-text-primary">{user?.name ?? 'Visitante'}</Text>
        <Text className="font-sans text-sm text-text-secondary">{user?.email ?? ''}</Text>
      </View>

      <Card className="mx-lg mt-lg flex-row">
        <Stat value={user?.reviewsCount ?? 0} label="Avaliações" />
        <View className="w-px bg-border" />
        <Stat value={user?.favoritesCount ?? 0} label="Favoritos" />
        <View className="w-px bg-border" />
        <Stat value={user?.registeredCount ?? 0} label="Cadastros" />
      </Card>

      {user?.isRestaurant ? (
        <View className="mx-lg mt-lg">
          <Text className="mb-sm font-heading text-base text-text-primary">Meu restaurante</Text>
          <Card>
            <Text className="font-heading text-base text-text-primary">
              {user.restaurant?.restaurantName ?? user.name}
            </Text>
            {user.restaurant?.address ? (
              <Text className="mt-xs font-sans text-sm text-text-secondary">
                {user.restaurant.address}
              </Text>
            ) : null}
            {user.restaurant?.phone ? (
              <Text className="font-sans text-sm text-text-secondary">
                {user.restaurant.phone}
              </Text>
            ) : null}
            {user.restaurant && user.restaurant.dietaryOptions.length > 0 ? (
              <View className="mt-sm flex-row flex-wrap gap-xs">
                <DietaryBadgeRow options={user.restaurant.dietaryOptions} />
              </View>
            ) : null}
          </Card>
        </View>
      ) : (
        <View className="mx-lg mt-lg">
          <Text className="mb-sm font-heading text-base text-text-primary">Minhas preferências</Text>
          <View className="flex-row flex-wrap gap-xs">
            {user && user.dietaryPreferences.length > 0 ? (
              <DietaryBadgeRow options={user.dietaryPreferences} />
            ) : (
              <Text className="font-sans text-sm text-text-secondary">
                Nenhuma preferência definida.
              </Text>
            )}
          </View>
        </View>
      )}

      <View className="mx-lg mt-xl gap-sm">
        {user?.isRestaurant ? (
          <Button
            label="Cadastrar restaurante"
            onPress={() => router.push('/establishment/register')}
            leftIcon={<MaterialCommunityIcons name="storefront-outline" size={18} color={Theme.colors.white} />}
          />
        ) : null}
        <Button
          label="Editar perfil"
          variant="outline"
          onPress={() => router.push('/profile/edit')}
          leftIcon={<MaterialCommunityIcons name="account-edit-outline" size={18} color={Theme.colors.primary} />}
        />
        <Button label="Sair" variant="danger" loading={logout.isPending} onPress={handleLogout} />
      </View>
    </ScrollView>
  );
}
