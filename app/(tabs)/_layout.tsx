import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Theme } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

/** Mapa é sempre a rota inicial das tabs (regra de navegação). */
export const unstable_settings = {
  initialRouteName: 'index',
};

import type { ColorValue } from 'react-native';

type IconName = React.ComponentProps<typeof MaterialCommunityIcons>['name'];

function tabIcon(name: IconName) {
  return ({ color, size }: { color: ColorValue; size: number }) => (
    <MaterialCommunityIcons name={name} color={color} size={size} />
  );
}

export default function TabsLayout() {
  const { user } = useAuth();
  const isRestaurant = user?.isRestaurant ?? false;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Theme.colors.primary,
        tabBarInactiveTintColor: Theme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: Theme.colors.surface,
          borderTopColor: Theme.colors.border,
        },
        tabBarLabelStyle: { fontSize: 11 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Mapa', tabBarIcon: tabIcon('map-outline') }}
      />
      <Tabs.Screen
        name="list"
        options={{ title: 'Lista', tabBarIcon: tabIcon('format-list-bulleted') }}
      />
      {/* Consumidor vê Favoritos; restaurante vê Cadastrar. A aba oposta fica
          oculta (href: null) para não aparecer na barra. */}
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Favoritos',
          tabBarIcon: tabIcon('heart-outline'),
          href: isRestaurant ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="cadastrar"
        options={{
          title: 'Cadastrar',
          tabBarIcon: tabIcon('storefront-outline'),
          href: isRestaurant ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Perfil', tabBarIcon: tabIcon('account-outline') }}
      />
    </Tabs>
  );
}
