/**
 * Cliente HTTP REST (Axios) + interceptors + mock adapter.
 *
 * Como o backend ainda não existe, axios-mock-adapter intercepta todas as
 * rotas e responde com dados realistas. Para plugar um backend real, basta
 * remover `installMockAdapter(api)` e configurar EXPO_PUBLIC_API_URL.
 */
import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import MockAdapter from 'axios-mock-adapter';
import {
  buildMockReviews,
  mockUser,
  mockUserForEmail,
  MOCK_TOKEN,
} from '@/data/mock-user';
import { mockEstablishments } from '@/data/mock-establishments';
import type {
  AuthResponse,
  EstablishmentListResponse,
} from '@/types/api.types';
import type {
  CreateEstablishmentPayload,
  DietaryOption,
  EstablishmentDTO,
} from '@/types/establishment.types';
import type { ReviewDTO } from '@/types/user.types';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.foodsafe.dev';

/** Provedor do token de auth. Injetado pelo auth.store para evitar acoplamento. */
let authTokenProvider: () => string | null = () => null;

/** Define a função usada pelos interceptors para obter o token atual. */
export function setAuthTokenProvider(provider: () => string | null): void {
  authTokenProvider = provider;
}

/** Callback chamado quando a API responde 401 (sessão expirada). */
let onUnauthorized: () => void = () => {};
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: injeta Bearer token.
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = authTokenProvider();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

// Response interceptor: trata 401 (logout) e normaliza erros.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      onUnauthorized();
    }
    return Promise.reject(error);
  },
);

// --- Mock adapter ----------------------------------------------------------

/** Simula latência de rede realista. */
const NETWORK_DELAY_MS = 450;

function paginate<T>(items: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize;
  const data = items.slice(start, start + pageSize);
  return {
    data,
    page,
    pageSize,
    total: items.length,
    hasMore: start + pageSize < items.length,
  };
}

function filterEstablishments(params: URLSearchParams): EstablishmentDTO[] {
  const dietary = params.getAll('dietary[]') as DietaryOption[];
  const search = params.get('search')?.toLowerCase() ?? '';

  return mockEstablishments.filter((est) => {
    const matchesDietary =
      dietary.length === 0 ||
      dietary.every((opt) => est.dietaryOptions.includes(opt));
    const matchesSearch =
      !search ||
      est.name.toLowerCase().includes(search) ||
      est.address.toLowerCase().includes(search);
    return matchesDietary && matchesSearch;
  });
}

/** Instala todas as rotas mock no adapter. */
export function installMockAdapter(instance: AxiosInstance): MockAdapter {
  const mock = new MockAdapter(instance, { delayResponse: NETWORK_DELAY_MS });

  // GET /establishments?lat=&lng=&radius=&dietary[]=&search=&page=&pageSize=
  mock.onGet('/establishments').reply((config) => {
    const params = new URLSearchParams(config.params as Record<string, string>);
    // axios serializa arrays; reconstrói a partir do objeto params se necessário.
    const raw = (config.params ?? {}) as Record<string, unknown>;
    const search = new URLSearchParams();
    if (typeof raw.search === 'string') search.set('search', raw.search);
    const dietary = (raw['dietary[]'] ?? raw.dietary) as string[] | string | undefined;
    if (Array.isArray(dietary)) dietary.forEach((d) => search.append('dietary[]', d));
    else if (typeof dietary === 'string') search.append('dietary[]', dietary);

    const page = Number(raw.page ?? 1);
    const pageSize = Number(raw.pageSize ?? 10);
    const filtered = filterEstablishments(search);
    const body: EstablishmentListResponse = paginate(filtered, page, pageSize);
    return [200, body];
  });

  // GET /establishments/:id
  mock.onGet(/\/establishments\/[^/]+$/).reply((config) => {
    const id = config.url?.split('/').pop();
    const est = mockEstablishments.find((e) => e.id === id);
    return est ? [200, { data: est }] : [404, { message: 'Estabelecimento não encontrado' }];
  });

  // POST /establishments
  mock.onPost('/establishments').reply((config) => {
    const payload = JSON.parse(config.data as string) as CreateEstablishmentPayload;
    const created: EstablishmentDTO = {
      id: `est-${Date.now()}`,
      name: payload.name,
      type: payload.type,
      description: payload.description,
      address: payload.address,
      latitude: payload.latitude ?? -23.5614,
      longitude: payload.longitude ?? -46.6562,
      phone: payload.phone,
      dietaryOptions: payload.dietaryOptions,
      rating: 0,
      totalReviews: 0,
      imageUrl: payload.imageUrl,
      menuItems: payload.menuItems.map((item, i) => ({ ...item, id: `mi-new-${i}` })),
    };
    return [201, { data: created }];
  });

  // GET /establishments/:id/reviews
  mock.onGet(/\/establishments\/[^/]+\/reviews$/).reply((config) => {
    const id = config.url?.split('/')[2] ?? '';
    const reviews: ReviewDTO[] = buildMockReviews(id);
    return [200, { data: reviews }];
  });

  // POST /establishments/:id/reviews
  mock.onPost(/\/establishments\/[^/]+\/reviews$/).reply((config) => {
    const id = config.url?.split('/')[2] ?? '';
    const payload = JSON.parse(config.data as string) as { rating: number; comment?: string };
    const created: ReviewDTO = {
      id: `rev-${Date.now()}`,
      establishmentId: id,
      userId: mockUser.id,
      userName: mockUser.name,
      userAvatarUrl: mockUser.avatarUrl,
      rating: payload.rating,
      comment: payload.comment,
      createdAt: new Date().toISOString(),
    };
    return [201, { data: created }];
  });

  // POST /auth/login
  mock.onPost('/auth/login').reply((config) => {
    const { email } = JSON.parse(config.data as string) as { email: string; password: string };
    // O usuário base depende do e-mail (restaurante vs. consumidor).
    const base = mockUserForEmail(email);
    const body: AuthResponse = { token: MOCK_TOKEN, user: { ...base, email } };
    return [200, body];
  });

  // POST /auth/register
  mock.onPost('/auth/register').reply((config) => {
    const { name, email, role, restaurant } = JSON.parse(config.data as string) as {
      name: string;
      email: string;
      role?: 'consumer' | 'restaurant';
      restaurant?: typeof mockUser.restaurant;
    };
    const isRestaurant = role === 'restaurant';
    const body: AuthResponse = {
      token: MOCK_TOKEN,
      user: {
        ...mockUser,
        id: `${isRestaurant ? 'rest' : 'user'}-${Date.now()}`,
        name,
        email,
        role: isRestaurant ? 'restaurant' : 'consumer',
        favoriteIds: [],
        dietaryPreferences: isRestaurant ? [] : mockUser.dietaryPreferences,
        reviewsCount: 0,
        registeredCount: 0,
        restaurant: isRestaurant ? restaurant : undefined,
      },
    };
    return [201, body];
  });

  // GET /users/me
  mock.onGet('/users/me').reply(200, { data: mockUser });

  // PATCH /users/me
  mock.onPatch('/users/me').reply((config) => {
    const patch = JSON.parse(config.data as string) as Partial<typeof mockUser>;
    return [200, { data: { ...mockUser, ...patch } }];
  });

  // Qualquer rota não mapeada passa adiante (útil se plugar backend real).
  mock.onAny().passThrough();

  return mock;
}

// Instala o mock imediatamente (remover quando houver backend real).
installMockAdapter(api);
