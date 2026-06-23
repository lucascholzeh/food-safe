import { Stack } from 'expo-router';

/** Login é a rota inicial do fluxo de autenticação. */
export const unstable_settings = {
  initialRouteName: 'login',
};

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
