/**
 * Camadas de armazenamento (equivalente a SharedPreferences do Android).
 *
 * - {@link SecureStorageService}: dados sensíveis (token JWT, credenciais) →
 *   expo-secure-store (Keychain/Keystore).
 * - {@link PreferencesService}: preferências não-sensíveis e cache leve →
 *   AsyncStorage.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import type { DietaryOption, GeoLocation } from '@/types/establishment.types';
import type { UserDTO } from '@/types/user.types';

// --- Chaves ----------------------------------------------------------------

const SECURE_KEYS = {
  authToken: 'foodsafe.auth_token',
  credentials: 'foodsafe.credentials',
} as const;

const PREF_KEYS = {
  dietaryPreferences: 'foodsafe.pref.dietary',
  onboardingCompleted: 'foodsafe.pref.onboarding_completed',
  lastLocation: 'foodsafe.pref.last_location',
  currentUser: 'foodsafe.pref.current_user',
} as const;

// --- Dados sensíveis -------------------------------------------------------

export class SecureStorageService {
  /** Persiste o token JWT de autenticação. */
  async saveAuthToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(SECURE_KEYS.authToken, token);
  }

  /** Recupera o token JWT (ou null). */
  async getAuthToken(): Promise<string | null> {
    return SecureStore.getItemAsync(SECURE_KEYS.authToken);
  }

  /** Remove o token JWT (logout). */
  async clearAuthToken(): Promise<void> {
    await SecureStore.deleteItemAsync(SECURE_KEYS.authToken);
  }

  /** Persiste credenciais (ex.: para "lembrar de mim"). */
  async saveUserCredentials(email: string, password: string): Promise<void> {
    await SecureStore.setItemAsync(
      SECURE_KEYS.credentials,
      JSON.stringify({ email, password }),
    );
  }

  /** Recupera credenciais salvas (ou null). */
  async getUserCredentials(): Promise<{ email: string; password: string } | null> {
    const raw = await SecureStore.getItemAsync(SECURE_KEYS.credentials);
    return raw ? (JSON.parse(raw) as { email: string; password: string }) : null;
  }

  /** Limpa tudo que é sensível (usado no logout). */
  async clearAll(): Promise<void> {
    await Promise.all([
      SecureStore.deleteItemAsync(SECURE_KEYS.authToken),
      SecureStore.deleteItemAsync(SECURE_KEYS.credentials),
    ]);
  }
}

// --- Preferências não-sensíveis -------------------------------------------

export class PreferencesService {
  /** Salva as preferências alimentares do usuário. */
  async saveDietaryPreferences(options: DietaryOption[]): Promise<void> {
    await AsyncStorage.setItem(PREF_KEYS.dietaryPreferences, JSON.stringify(options));
  }

  /** Recupera as preferências alimentares (lista vazia se nenhuma). */
  async getDietaryPreferences(): Promise<DietaryOption[]> {
    const raw = await AsyncStorage.getItem(PREF_KEYS.dietaryPreferences);
    return raw ? (JSON.parse(raw) as DietaryOption[]) : [];
  }

  /** Marca o onboarding como concluído. */
  async saveOnboardingCompleted(): Promise<void> {
    await AsyncStorage.setItem(PREF_KEYS.onboardingCompleted, 'true');
  }

  /** Indica se o onboarding já foi concluído. */
  async isOnboardingCompleted(): Promise<boolean> {
    return (await AsyncStorage.getItem(PREF_KEYS.onboardingCompleted)) === 'true';
  }

  /** Salva a última localização conhecida (cache leve). */
  async saveLastLocation(location: GeoLocation): Promise<void> {
    await AsyncStorage.setItem(PREF_KEYS.lastLocation, JSON.stringify(location));
  }

  /** Recupera a última localização conhecida (ou null). */
  async getLastLocation(): Promise<GeoLocation | null> {
    const raw = await AsyncStorage.getItem(PREF_KEYS.lastLocation);
    return raw ? (JSON.parse(raw) as GeoLocation) : null;
  }

  /**
   * Persiste o usuário autenticado (DTO) para reidratar a sessão no boot.
   * Necessário enquanto o backend é mock: `/users/me` não tem sessão e não
   * sabe distinguir consumidor de restaurante.
   */
  async saveCurrentUser(user: UserDTO): Promise<void> {
    await AsyncStorage.setItem(PREF_KEYS.currentUser, JSON.stringify(user));
  }

  /** Recupera o usuário autenticado persistido (ou null). */
  async getCurrentUser(): Promise<UserDTO | null> {
    const raw = await AsyncStorage.getItem(PREF_KEYS.currentUser);
    return raw ? (JSON.parse(raw) as UserDTO) : null;
  }

  /** Remove o usuário persistido (logout). */
  async clearCurrentUser(): Promise<void> {
    await AsyncStorage.removeItem(PREF_KEYS.currentUser);
  }
}

// Instâncias compartilhadas.
export const secureStorage = new SecureStorageService();
export const preferences = new PreferencesService();
