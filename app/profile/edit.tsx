import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActionSheetIOS,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DIETARY_META, DIETARY_ORDER } from '@/constants/dietary';
import { Theme } from '@/constants/theme';
import { useAuth, useUpdateProfile } from '@/hooks/useAuth';
import type { DietaryOption } from '@/types/establishment.types';

/**
 * Edição de perfil: nome, foto (câmera ou galeria) e preferências alimentares.
 * O e-mail é apenas leitura (identifica a conta). Persiste via useUpdateProfile.
 */
export default function EditProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();

  const [name, setName] = useState(user?.name ?? '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? '');
  const [preferences, setPreferences] = useState<DietaryOption[]>(
    user?.dietaryPreferences ?? [],
  );
  const [nameError, setNameError] = useState<string>();

  function togglePreference(option: DietaryOption) {
    setPreferences((prev) =>
      prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option],
    );
  }

  // --- Foto do perfil ------------------------------------------------------

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à câmera nas configurações do dispositivo.',
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUrl(result.assets[0].uri);
    }
  }

  async function pickFromGallery() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permissão necessária',
        'Permita o acesso à galeria nas configurações do dispositivo.',
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setAvatarUrl(result.assets[0].uri);
    }
  }

  /** Abre o menu de opções para trocar a foto (câmera / galeria / remover). */
  function changePhoto() {
    const hasPhoto = !!avatarUrl.trim();

    if (Platform.OS === 'ios') {
      const options = hasPhoto
        ? ['Tirar foto', 'Escolher da galeria', 'Remover foto', 'Cancelar']
        : ['Tirar foto', 'Escolher da galeria', 'Cancelar'];
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options,
          cancelButtonIndex: options.length - 1,
          destructiveButtonIndex: hasPhoto ? 2 : undefined,
        },
        (index) => {
          if (index === 0) void takePhoto();
          else if (index === 1) void pickFromGallery();
          else if (hasPhoto && index === 2) setAvatarUrl('');
        },
      );
      return;
    }

    // Android: menu via Alert com botões.
    Alert.alert('Foto de perfil', undefined, [
      { text: 'Tirar foto', onPress: () => void takePhoto() },
      { text: 'Escolher da galeria', onPress: () => void pickFromGallery() },
      ...(hasPhoto
        ? [{ text: 'Remover foto', style: 'destructive' as const, onPress: () => setAvatarUrl('') }]
        : []),
      { text: 'Cancelar', style: 'cancel' as const },
    ]);
  }

  function handleSave() {
    const trimmed = name.trim();
    if (!trimmed) {
      setNameError('Informe seu nome.');
      return;
    }

    updateProfile.mutate(
      { name: trimmed, avatarUrl: avatarUrl.trim(), dietaryPreferences: preferences },
      {
        onSuccess: () => router.back(),
        onError: () =>
          Alert.alert('Erro', 'Não foi possível salvar o perfil. Tente novamente.'),
      },
    );
  }

  const initials = (name.trim() || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join('');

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
          <Text className="flex-1 font-heading text-xl text-text-primary">Editar perfil</Text>
        </View>

        <View className="gap-lg p-lg">
          {/* Avatar (toque para trocar a foto) */}
          <View className="items-center">
            <Pressable
              onPress={changePhoto}
              className="active:opacity-80"
              accessibilityRole="button"
              accessibilityLabel="Trocar foto de perfil"
            >
              <Avatar uri={avatarUrl.trim() || undefined} initials={initials} size={96} />
              <View
                className="absolute bottom-0 right-0 h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-primary"
              >
                <MaterialCommunityIcons name="camera" size={16} color={Theme.colors.white} />
              </View>
            </Pressable>
            <Pressable onPress={changePhoto} hitSlop={8} className="mt-sm">
              <Text className="font-sans-medium text-sm text-primary">Trocar foto</Text>
            </Pressable>
          </View>

          {/* Nome */}
          <Input
            label="Nome"
            required
            value={name}
            onChangeText={(v) => {
              setName(v);
              setNameError(undefined);
            }}
            placeholder="Seu nome"
            error={nameError}
            autoCapitalize="words"
          />

          {/* E-mail (somente leitura) */}
          <Input
            label="E-mail"
            value={user?.email ?? ''}
            editable={false}
            helperText="O e-mail da conta não pode ser alterado aqui."
          />

          {/* Preferências alimentares */}
          <View>
            <Text className="mb-sm font-sans-medium text-sm text-text-primary">
              Minhas preferências
            </Text>
            <View className="flex-row flex-wrap gap-sm">
              {DIETARY_ORDER.map((option) => {
                const selected = preferences.includes(option);
                const meta = DIETARY_META[option];
                return (
                  <Pressable
                    key={option}
                    onPress={() => togglePreference(option)}
                    className={`h-9 flex-row items-center gap-xs rounded-full border px-md ${
                      selected ? 'border-primary bg-primary' : 'border-border bg-surface'
                    }`}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <MaterialCommunityIcons
                      name={meta.icon}
                      size={15}
                      color={selected ? Theme.colors.white : Theme.colors.textSecondary}
                    />
                    <Text
                      className={`font-sans-medium text-sm ${
                        selected ? 'text-white' : 'text-text-secondary'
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
      </ScrollView>

      {/* Barra de ação fixa */}
      <View
        className="absolute inset-x-0 border-t border-border bg-surface px-lg pt-md"
        style={{ bottom: 0, paddingBottom: insets.bottom + 12 }}
      >
        <Button
          label="Salvar alterações"
          loading={updateProfile.isPending}
          onPress={handleSave}
        />
      </View>
    </KeyboardAvoidingView>
  );
}
