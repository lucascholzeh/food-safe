/**
 * Hooks de autenticação: login, registro, logout e acesso ao usuário atual.
 */
import { useMutation } from '@tanstack/react-query';
import { UserProfile } from '@/models/UserProfile';
import { authService } from '@/services/auth.service';
import { preferences } from '@/services/storage.service';
import { useAuthStore } from '@/store/auth.store';
import type { DietaryOption } from '@/types/establishment.types';
import type { LoginCredentials, RegisterPayload } from '@/types/user.types';

/** Acesso reativo ao estado de autenticação. */
export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isHydrating = useAuthStore((s) => s.isHydrating);
  return { user, isAuthenticated, isHydrating };
}

/** Mutation de login. Sincroniza preferências alimentares do usuário. */
export function useLogin() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: (credentials: LoginCredentials) => authService.login(credentials),
    onSuccess: async ({ token, user }) => {
      await signIn(token, user);
      await preferences.saveDietaryPreferences(user.dietaryPreferences);
    },
  });
}

/** Mutation de registro. */
export function useRegister() {
  const signIn = useAuthStore((s) => s.signIn);
  return useMutation({
    mutationFn: (payload: RegisterPayload) => authService.register(payload),
    onSuccess: async ({ token, user }) => {
      await signIn(token, user);
    },
  });
}

/** Dados editáveis do perfil. */
export interface ProfileUpdate {
  name?: string;
  avatarUrl?: string;
  dietaryPreferences?: DietaryOption[];
}

/**
 * Mutation de edição de perfil. Persiste via API (mock) e atualiza o usuário em
 * memória aplicando a mudança sobre o perfil ATUAL — assim o papel e os dados de
 * restaurante são preservados (o mock de `/users/me` não conhece a sessão).
 */
export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  return useMutation({
    mutationFn: async (update: ProfileUpdate) => {
      await authService.updateProfile(update);
      const current = useAuthStore.getState().user;
      if (!current) throw new Error('Usuário não autenticado');
      // Aplica sobre uma cópia do perfil atual (nova referência p/ re-render).
      const next = new UserProfile(current.toDTO());
      next.setProfile({ name: update.name, avatarUrl: update.avatarUrl });
      if (update.dietaryPreferences) {
        next.setDietaryPreferences(update.dietaryPreferences);
      }
      return next;
    },
    onSuccess: async (user, update) => {
      setUser(user);
      if (update.dietaryPreferences) {
        await preferences.saveDietaryPreferences(update.dietaryPreferences);
      }
    },
  });
}

/** Mutation de logout. */
export function useLogout() {
  const signOut = useAuthStore((s) => s.signOut);
  return useMutation({
    mutationFn: () => signOut(),
  });
}
