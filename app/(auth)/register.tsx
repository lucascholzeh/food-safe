import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DIETARY_META, DIETARY_ORDER } from '@/constants/dietary';
import { Theme } from '@/constants/theme';
import { useRegister } from '@/hooks/useAuth';
import type { DietaryOption } from '@/types/establishment.types';
import type { UserRole } from '@/types/user.types';
import { registerSchema } from '@/utils/validators';

interface FormErrors {
  name?: string;
  email?: string;
  password?: string;
  restaurantName?: string;
  address?: string;
  phone?: string;
  dietaryOptions?: string;
}

const ROLES: Array<{ key: UserRole; label: string; icon: string; hint: string }> = [
  { key: 'consumer', label: 'Sou cliente', icon: 'account', hint: 'Buscar lugares' },
  { key: 'restaurant', label: 'Sou restaurante', icon: 'storefront', hint: 'Cadastrar meu local' },
];

export default function RegisterScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const register = useRegister();

  const [role, setRole] = useState<UserRole>('consumer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Campos específicos de restaurante.
  const [restaurantName, setRestaurantName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [dietaryOptions, setDietaryOptions] = useState<DietaryOption[]>([]);

  const [errors, setErrors] = useState<FormErrors>({});

  function toggleDietary(option: DietaryOption) {
    setDietaryOptions((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option],
    );
    setErrors((e) => ({ ...e, dietaryOptions: undefined }));
  }

  const handleSubmit = () => {
    const restaurant =
      role === 'restaurant'
        ? { restaurantName, address, phone, dietaryOptions }
        : undefined;

    const result = registerSchema.safeParse({ name, email, password, role, restaurant });
    if (!result.success) {
      const f = result.error.flatten().fieldErrors;
      // Erros aninhados do objeto restaurant.
      const restErrors = result.error.issues.filter((i) => i.path[0] === 'restaurant');
      const restField = (key: string) =>
        restErrors.find((i) => i.path[1] === key)?.message;
      setErrors({
        name: f.name?.[0],
        email: f.email?.[0],
        password: f.password?.[0],
        restaurantName: restField('restaurantName'),
        address: restField('address'),
        phone: restField('phone'),
        dietaryOptions: restField('dietaryOptions'),
      });
      return;
    }
    setErrors({});
    register.mutate(result.data, {
      onSuccess: () => router.replace('/(tabs)'),
    });
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-background"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Stack.Screen options={{ headerShown: true, title: 'Criar conta' }} />
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, padding: 24, paddingBottom: insets.bottom + 24 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Seletor de tipo de conta */}
        <Text className="mb-sm font-heading text-base text-text-primary">Tipo de conta</Text>
        <View className="mb-lg flex-row gap-sm">
          {ROLES.map((r) => {
            const active = role === r.key;
            return (
              <Pressable
                key={r.key}
                onPress={() => setRole(r.key)}
                className={`flex-1 items-center rounded-xl border p-md ${
                  active ? 'border-primary bg-primary/10' : 'border-border bg-surface'
                }`}
              >
                <MaterialCommunityIcons
                  name={r.icon as never}
                  size={26}
                  color={active ? Theme.colors.primary : Theme.colors.textSecondary}
                />
                <Text
                  className={`mt-xs font-heading text-sm ${
                    active ? 'text-primary' : 'text-text-primary'
                  }`}
                >
                  {r.label}
                </Text>
                <Text className="font-sans text-xs text-text-secondary">{r.hint}</Text>
              </Pressable>
            );
          })}
        </View>

        <View className="gap-md">
          <Input
            label={role === 'restaurant' ? 'Nome do responsável' : 'Nome'}
            value={name}
            onChangeText={setName}
            error={errors.name}
            autoComplete="name"
            textContentType="name"
            required
          />
          <Input
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            required
          />
          <Input
            label="Senha"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            helperText="Mínimo de 6 caracteres"
            secureTextEntry
            autoComplete="password-new"
            textContentType="newPassword"
            required
          />

          {/* Dados do restaurante */}
          {role === 'restaurant' ? (
            <View className="mt-sm gap-md rounded-xl border border-border bg-surface p-md">
              <Text className="font-heading text-base text-text-primary">
                Dados do restaurante
              </Text>
              <Input
                label="Nome do restaurante"
                value={restaurantName}
                onChangeText={setRestaurantName}
                error={errors.restaurantName}
                required
              />
              <Input
                label="Endereço"
                value={address}
                onChangeText={setAddress}
                error={errors.address}
                required
              />
              <Input
                label="Telefone"
                value={phone}
                onChangeText={setPhone}
                error={errors.phone}
                keyboardType="phone-pad"
                required
              />
              <View>
                <Text className="mb-xs font-sans-semibold text-sm text-text-primary">
                  Opções alimentares oferecidas
                </Text>
                <View className="flex-row flex-wrap gap-xs">
                  {DIETARY_ORDER.map((option) => {
                    const meta = DIETARY_META[option];
                    const selected = dietaryOptions.includes(option);
                    return (
                      <Pressable
                        key={option}
                        onPress={() => toggleDietary(option)}
                        className={`flex-row items-center gap-xs rounded-full border px-md py-xs ${
                          selected ? 'border-primary bg-primary/10' : 'border-border bg-background'
                        }`}
                      >
                        <MaterialCommunityIcons
                          name={meta.icon}
                          size={16}
                          color={selected ? Theme.colors.primary : meta.color}
                        />
                        <Text
                          className={`font-sans text-sm ${
                            selected ? 'text-primary' : 'text-text-secondary'
                          }`}
                        >
                          {meta.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                {errors.dietaryOptions ? (
                  <Text className="mt-xs font-sans text-sm text-error">
                    {errors.dietaryOptions}
                  </Text>
                ) : null}
              </View>
            </View>
          ) : null}

          {register.isError ? (
            <Text className="font-sans text-sm text-error">
              Não foi possível criar a conta. Tente novamente.
            </Text>
          ) : null}

          <Button
            label="Criar conta"
            loading={register.isPending}
            onPress={handleSubmit}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
