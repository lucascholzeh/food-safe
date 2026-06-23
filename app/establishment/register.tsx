import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DIETARY_META, DIETARY_ORDER } from '@/constants/dietary';
import { Theme } from '@/constants/theme';
import { useCreateEstablishment } from '@/hooks/useEstablishments';
import type { DietaryOption, EstablishmentType } from '@/types/establishment.types';
import { establishmentSchema, menuItemSchema } from '@/utils/validators';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface MenuItemDraft {
  name: string;
  description: string;
  price: string;
  dietaryOptions: DietaryOption[];
}

interface FormErrors {
  name?: string;
  type?: string;
  description?: string;
  address?: string;
  phone?: string;
  dietaryOptions?: string;
  menuItems?: string[];
  general?: string;
}

const EMPTY_MENU_ITEM: MenuItemDraft = {
  name: '',
  description: '',
  price: '',
  dietaryOptions: [],
};

const ESTABLISHMENT_TYPES: Array<{ key: EstablishmentType; label: string; icon: string }> = [
  { key: 'restaurant', label: 'Restaurante', icon: 'silverware-fork-knife' },
  { key: 'cafe', label: 'Café', icon: 'coffee' },
  { key: 'bar', label: 'Bar', icon: 'glass-mug-variant' },
];

// ---------------------------------------------------------------------------
// Screen
// ---------------------------------------------------------------------------

export default function RegisterEstablishmentScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { mutate: createEstablishment, isPending } = useCreateEstablishment();

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<EstablishmentType | null>(null);
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [dietaryOptions, setDietaryOptions] = useState<DietaryOption[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemDraft[]>([]);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});

  // ---------------------------------------------------------------------------
  // Photo picker
  // ---------------------------------------------------------------------------

  async function pickImage() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria nas configurações do dispositivo.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  }

  // ---------------------------------------------------------------------------
  // Dietary multi-select
  // ---------------------------------------------------------------------------

  function toggleDietary(option: DietaryOption) {
    setDietaryOptions((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option],
    );
    setErrors((e) => ({ ...e, dietaryOptions: undefined }));
  }

  // ---------------------------------------------------------------------------
  // Menu items
  // ---------------------------------------------------------------------------

  function addMenuItem() {
    setMenuItems((prev) => [...prev, { ...EMPTY_MENU_ITEM }]);
  }

  function removeMenuItem(index: number) {
    setMenuItems((prev) => prev.filter((_, i) => i !== index));
    setErrors((e) => {
      const next = [...(e.menuItems ?? [])];
      next.splice(index, 1);
      return { ...e, menuItems: next };
    });
  }

  function updateMenuItem(index: number, field: keyof MenuItemDraft, value: string | DietaryOption[]) {
    setMenuItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  }

  function toggleMenuItemDietary(index: number, option: DietaryOption) {
    const current = menuItems[index].dietaryOptions;
    const updated = current.includes(option)
      ? current.filter((o) => o !== option)
      : [...current, option];
    updateMenuItem(index, 'dietaryOptions', updated);
  }

  // ---------------------------------------------------------------------------
  // Submit
  // ---------------------------------------------------------------------------

  function handleSubmit() {
    const newErrors: FormErrors = {};

    // Validate menu items first to collect per-item errors
    const menuItemErrors: string[] = menuItems.map((item) => {
      const priceNum = parseFloat(item.price.replace(',', '.'));
      const result = menuItemSchema.safeParse({
        name: item.name,
        description: item.description || undefined,
        price: isNaN(priceNum) ? -1 : priceNum,
        dietaryOptions: item.dietaryOptions,
      });
      if (!result.success) {
        return result.error.issues[0]?.message ?? 'Item inválido';
      }
      return '';
    });

    if (menuItemErrors.some(Boolean)) {
      newErrors.menuItems = menuItemErrors;
    }

    // Validate main form
    const result = establishmentSchema.safeParse({
      name,
      type: type ?? '',
      description,
      address,
      phone,
      dietaryOptions,
      menuItems: menuItems.map((item) => ({
        name: item.name,
        description: item.description || undefined,
        price: parseFloat(item.price.replace(',', '.')) || 0,
        dietaryOptions: item.dietaryOptions,
      })),
      imageUrl: undefined,
    });

    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof FormErrors;
        if (field && field !== 'menuItems') {
          newErrors[field] = issue.message;
        }
      }
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    createEstablishment(
      {
        name,
        type: type!,
        description,
        address,
        phone,
        dietaryOptions,
        menuItems: menuItems.map((item) => ({
          name: item.name,
          description: item.description || undefined,
          price: parseFloat(item.price.replace(',', '.')),
          dietaryOptions: item.dietaryOptions,
        })),
        imageUrl: imageUri ?? undefined,
      },
      {
        onSuccess: () => {
          Alert.alert('Sucesso!', 'Estabelecimento cadastrado com sucesso.', [
            { text: 'OK', onPress: () => router.replace('/(tabs)/list') },
          ]);
        },
        onError: () => {
          setErrors({ general: 'Erro ao cadastrar. Tente novamente.' });
        },
      },
    );
  }

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View
          className="flex-row items-center border-b border-border bg-surface px-lg pb-md"
          style={{ paddingTop: insets.top + 12 }}
        >
          <Pressable
            onPress={() => router.back()}
            className="mr-md h-10 w-10 items-center justify-center rounded-full active:bg-border"
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={Theme.colors.textPrimary} />
          </Pressable>
          <Text className="flex-1 font-heading text-xl text-text-primary">
            Cadastrar estabelecimento
          </Text>
        </View>

        <View className="gap-lg p-lg">
          {/* Foto do estabelecimento */}
          <Pressable
            onPress={pickImage}
            className="h-48 w-full items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-border bg-surface active:opacity-80"
          >
            {imageUri ? (
              <Image
                source={{ uri: imageUri }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
              />
            ) : (
              <View className="items-center gap-sm">
                <MaterialCommunityIcons
                  name="camera-plus-outline"
                  size={40}
                  color={Theme.colors.textSecondary}
                />
                <Text className="font-sans text-sm text-text-secondary">
                  Toque para adicionar uma foto
                </Text>
              </View>
            )}
          </Pressable>

          {/* Dados básicos */}
          <Input
            label="Nome do estabelecimento"
            required
            value={name}
            onChangeText={(v) => { setName(v); setErrors((e) => ({ ...e, name: undefined })); }}
            placeholder="Ex: Verde Vida Restaurante"
            error={errors.name}
          />

          {/* Tipo */}
          <View>
            <Text className="mb-xs font-sans-medium text-sm text-text-primary">
              Tipo <Text className="text-error">*</Text>
            </Text>
            <View className="flex-row gap-sm">
              {ESTABLISHMENT_TYPES.map(({ key, label, icon }) => {
                const selected = type === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => { setType(key); setErrors((e) => ({ ...e, type: undefined })); }}
                    className={`flex-1 items-center gap-xs rounded-md border-2 py-md ${
                      selected ? 'border-primary bg-primary/10' : 'border-border bg-surface'
                    }`}
                  >
                    <MaterialCommunityIcons
                      name={icon as never}
                      size={24}
                      color={selected ? Theme.colors.primary : Theme.colors.textSecondary}
                    />
                    <Text
                      className={`font-sans text-xs ${
                        selected ? 'text-primary' : 'text-text-secondary'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {errors.type ? (
              <Text className="mt-xs font-sans text-sm text-error">{errors.type}</Text>
            ) : null}
          </View>

          <Input
            label="Descrição"
            required
            value={description}
            onChangeText={(v) => { setDescription(v); setErrors((e) => ({ ...e, description: undefined })); }}
            placeholder="Descreva o estabelecimento…"
            multiline
            numberOfLines={3}
            style={{ minHeight: 80, textAlignVertical: 'top' }}
            error={errors.description}
          />

          <Input
            label="Endereço"
            required
            value={address}
            onChangeText={(v) => { setAddress(v); setErrors((e) => ({ ...e, address: undefined })); }}
            placeholder="Rua, número — Bairro, Cidade, SC"
            error={errors.address}
          />

          <Input
            label="Telefone"
            required
            value={phone}
            onChangeText={(v) => { setPhone(v); setErrors((e) => ({ ...e, phone: undefined })); }}
            placeholder="+55 48 99999-9999"
            keyboardType="phone-pad"
            error={errors.phone}
          />

          {/* Restrições alimentares */}
          <View>
            <Text className="mb-xs font-sans-medium text-sm text-text-primary">
              Opções alimentares especiais <Text className="text-error">*</Text>
            </Text>
            <View className="gap-sm">
              {DIETARY_ORDER.map((option) => {
                const meta = DIETARY_META[option];
                const selected = dietaryOptions.includes(option);
                return (
                  <Pressable
                    key={option}
                    onPress={() => toggleDietary(option)}
                    className={`flex-row items-center gap-md rounded-md border-2 p-md ${
                      selected ? 'border-primary bg-primary/5' : 'border-border bg-surface'
                    }`}
                  >
                    <View
                      className="h-8 w-8 items-center justify-center rounded-full"
                      style={{ backgroundColor: `${meta.color}22` }}
                    >
                      <MaterialCommunityIcons name={meta.icon} size={18} color={meta.color} />
                    </View>
                    <Text className="flex-1 font-sans text-base text-text-primary">
                      {meta.fullLabel}
                    </Text>
                    <MaterialCommunityIcons
                      name={selected ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={22}
                      color={selected ? Theme.colors.primary : Theme.colors.textSecondary}
                    />
                  </Pressable>
                );
              })}
            </View>
            {errors.dietaryOptions ? (
              <Text className="mt-xs font-sans text-sm text-error">{errors.dietaryOptions}</Text>
            ) : null}
          </View>

          {/* Cardápio */}
          <View>
            <View className="mb-sm flex-row items-center justify-between">
              <Text className="font-heading text-lg text-text-primary">Cardápio</Text>
              <Pressable
                onPress={addMenuItem}
                className="flex-row items-center gap-xs rounded-md bg-primary/10 px-sm py-xs active:opacity-80"
              >
                <MaterialCommunityIcons name="plus" size={16} color={Theme.colors.primary} />
                <Text className="font-sans-medium text-sm text-primary">Adicionar item</Text>
              </Pressable>
            </View>

            {menuItems.length === 0 ? (
              <View className="items-center rounded-md border border-dashed border-border py-lg">
                <MaterialCommunityIcons
                  name="food-outline"
                  size={32}
                  color={Theme.colors.textSecondary}
                />
                <Text className="mt-xs font-sans text-sm text-text-secondary">
                  Nenhum item adicionado
                </Text>
              </View>
            ) : (
              <View className="gap-md">
                {menuItems.map((item, index) => (
                  <View
                    key={index}
                    className="gap-sm rounded-lg border border-border bg-surface p-md"
                    style={{ elevation: 1 }}
                  >
                    <View className="flex-row items-center justify-between">
                      <Text className="font-sans-semibold text-sm text-text-primary">
                        Item {index + 1}
                      </Text>
                      <Pressable
                        onPress={() => removeMenuItem(index)}
                        hitSlop={8}
                        accessibilityLabel="Remover item"
                      >
                        <MaterialCommunityIcons
                          name="trash-can-outline"
                          size={20}
                          color={Theme.colors.error}
                        />
                      </Pressable>
                    </View>

                    <Input
                      label="Nome do item"
                      required
                      value={item.name}
                      onChangeText={(v) => updateMenuItem(index, 'name', v)}
                      placeholder="Ex: Bowl de Quinoa"
                      error={errors.menuItems?.[index]}
                    />

                    <Input
                      label="Descrição (opcional)"
                      value={item.description}
                      onChangeText={(v) => updateMenuItem(index, 'description', v)}
                      placeholder="Ingredientes, alergênicos…"
                    />

                    <Input
                      label="Preço (R$)"
                      required
                      value={item.price}
                      onChangeText={(v) => updateMenuItem(index, 'price', v)}
                      placeholder="0,00"
                      keyboardType="numeric"
                    />

                    {/* Restrições do item */}
                    <View>
                      <Text className="mb-xs font-sans-medium text-xs text-text-secondary">
                        Opções deste item
                      </Text>
                      <View className="flex-row flex-wrap gap-xs">
                        {DIETARY_ORDER.map((option) => {
                          const meta = DIETARY_META[option];
                          const selected = item.dietaryOptions.includes(option);
                          return (
                            <Pressable
                              key={option}
                              onPress={() => toggleMenuItemDietary(index, option)}
                              className={`flex-row items-center gap-xs rounded-full border px-sm py-xs ${
                                selected
                                  ? 'border-primary bg-primary/10'
                                  : 'border-border bg-background'
                              }`}
                            >
                              <MaterialCommunityIcons
                                name={meta.icon}
                                size={14}
                                color={selected ? Theme.colors.primary : Theme.colors.textSecondary}
                              />
                              <Text
                                className={`font-sans text-xs ${
                                  selected ? 'text-primary' : 'text-text-secondary'
                                }`}
                              >
                                {meta.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Erro geral */}
          {errors.general ? (
            <View className="rounded-md bg-error/10 p-md">
              <Text className="font-sans text-sm text-error">{errors.general}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Barra de submit fixa */}
      <View
        className="absolute inset-x-0 border-t border-border bg-surface px-lg pt-md"
        style={{ bottom: 0, paddingBottom: insets.bottom + 12 }}
      >
        <Button
          label={isPending ? 'Cadastrando…' : 'Cadastrar estabelecimento'}
          onPress={handleSubmit}
          disabled={isPending}
          leftIcon={
            <MaterialCommunityIcons
              name="store-check-outline"
              size={18}
              color={Theme.colors.white}
            />
          }
        />
      </View>
    </KeyboardAvoidingView>
  );
}
