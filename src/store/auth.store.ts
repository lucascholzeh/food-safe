/**
 * Store global de autenticação (Zustand).
 *
 * Mantém o usuário autenticado e o token em memória; persistência sensível
 * fica no SecureStore (via storage.service). Também conecta o token aos
 * interceptors do Axios.
 */
import { create } from 'zustand';
import { UserProfile } from '@/models/UserProfile';
import { setAuthTokenProvider, setUnauthorizedHandler } from '@/services/api';
import { authService } from '@/services/auth.service';
import { preferences, secureStorage } from '@/services/storage.service';
import type { UserDTO } from '@/types/user.types';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isHydrating: boolean;
  isAuthenticated: boolean;
  /** Define sessão após login/registro e persiste o token. */
  signIn: (token: string, user: UserProfile) => Promise<void>;
  /** Encerra a sessão e limpa o SecureStore. */
  signOut: () => Promise<void>;
  /** Restaura sessão a partir do SecureStore no boot. */
  hydrate: () => Promise<void>;
  /** Atualiza o usuário em memória (ex.: após editar perfil ou favoritar). */
  setUser: (user: UserProfile) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isHydrating: true,
  isAuthenticated: false,

  signIn: async (token, user) => {
    await secureStorage.saveAuthToken(token);
    // Persiste o DTO para reidratar a MESMA conta no boot (mock não tem sessão).
    await preferences.saveCurrentUser(user.toDTO());
    set({ token, user, isAuthenticated: true });
  },

  signOut: async () => {
    await secureStorage.clearAll();
    await preferences.clearCurrentUser();
    set({ token: null, user: null, isAuthenticated: false });
  },

  hydrate: async () => {
    set({ isHydrating: true });
    try {
      const token = await secureStorage.getAuthToken();
      if (!token) {
        set({ token: null, user: null, isAuthenticated: false });
        return;
      }
      // Reidrata o usuário persistido no login. Preserva o papel correto
      // (consumidor vs. restaurante) — `/users/me` mock ignora quem está logado.
      const savedUser = await preferences.getCurrentUser();
      if (savedUser) {
        set({ token, user: new UserProfile(savedUser), isAuthenticated: true });
        return;
      }
      // Sem usuário salvo (sessão antiga): tenta o perfil; senão mantém o token.
      try {
        const user = await authService.getProfile();
        await preferences.saveCurrentUser(user.toDTO());
        set({ token, user, isAuthenticated: true });
      } catch {
        set({ token, isAuthenticated: true });
      }
    } finally {
      set({ isHydrating: false });
    }
  },

  setUser: (user) => {
    // Re-persiste para que edições de perfil sobrevivam ao reinício do app.
    void preferences.saveCurrentUser(user.toDTO());
    set({ user });
  },
}));

// Conecta o token aos interceptors do Axios (evita import circular).
setAuthTokenProvider(() => useAuthStore.getState().token);
// 401 → logout automático.
setUnauthorizedHandler(() => {
  void useAuthStore.getState().signOut();
});

/** Helper para reidratar um usuário a partir de DTO fora de componentes. */
export function userFromDTO(dto: UserDTO): UserProfile {
  return new UserProfile(dto);
}
