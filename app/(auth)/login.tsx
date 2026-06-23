import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useLogin } from '@/hooks/useAuth';
import { loginSchema } from '@/utils/validators';

export default function LoginScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const login = useLogin();

  const [email, setEmail] = useState('lucas@foodsafe.dev');
  const [password, setPassword] = useState('123456');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = () => {
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const fieldErrors = result.error.flatten().fieldErrors;
      setErrors({ email: fieldErrors.email?.[0], password: fieldErrors.password?.[0] });
      return;
    }
    setErrors({});
    login.mutate(result.data, {
      onSuccess: () => router.replace('/(tabs)'),
    });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24, paddingTop: insets.top + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        <Text className="font-heading-bold text-3xl text-primary">FoodSafe</Text>
        <Text className="mb-xl mt-xs font-sans text-base text-text-secondary">
          Entre para descobrir lugares perto de você.
        </Text>

        <View className="gap-md">
          <Input
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <Input
            label="Senha"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            secureTextEntry
            autoComplete="password"
            textContentType="password"
          />
          {login.isError ? (
            <Text className="font-sans text-sm text-error">
              Não foi possível entrar. Verifique suas credenciais.
            </Text>
          ) : null}
          <Button label="Entrar" loading={login.isPending} onPress={handleSubmit} />
        </View>

        <View className="mt-lg flex-row justify-center gap-xs">
          <Text className="font-sans text-sm text-text-secondary">Não tem conta?</Text>
          <Link href="/(auth)/register" className="font-sans-semibold text-sm text-primary">
            Cadastre-se
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
