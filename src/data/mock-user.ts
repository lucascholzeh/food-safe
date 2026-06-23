/**
 * Usuário e avaliações de mock para a camada de auth/reviews.
 */
import type { ReviewDTO, UserDTO } from '@/types/user.types';

export const mockUser: UserDTO = {
  id: 'user-001',
  name: 'Lucas Schoff',
  email: 'lucas@foodsafe.dev',
  role: 'consumer',
  avatarUrl: 'https://i.pravatar.cc/150?img=12',
  favoriteIds: ['est-003', 'est-008'],
  dietaryPreferences: ['gluten_free', 'lactose_free'],
  reviewsCount: 2,
  registeredCount: 1,
};

/**
 * Usuário de teste do tipo restaurante.
 * Login: restaurante@foodsafe.dev / senha: 123456
 */
export const mockRestaurantUser: UserDTO = {
  id: 'rest-001',
  name: 'Bistrô Sem Glúten',
  email: 'restaurante@foodsafe.dev',
  role: 'restaurant',
  // Foto de um restaurante (não de uma pessoa) — conta de teste tipo restaurante.
  avatarUrl:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=300&h=300&fit=crop',
  favoriteIds: [],
  dietaryPreferences: [],
  reviewsCount: 0,
  registeredCount: 3,
  restaurant: {
    restaurantName: 'Bistrô Sem Glúten',
    address: 'Rua Henrique Lage, 120 - Centro, Criciúma - SC',
    phone: '(48) 99876-5432',
    dietaryOptions: ['gluten_free', 'lactose_free'],
  },
};

/** E-mails que o mock reconhece como contas de restaurante. */
const RESTAURANT_EMAILS = new Set([mockRestaurantUser.email]);

/** Resolve qual usuário mock retornar com base no e-mail informado no login. */
export function mockUserForEmail(email: string): UserDTO {
  return RESTAURANT_EMAILS.has(email.toLowerCase().trim())
    ? mockRestaurantUser
    : mockUser;
}

/** Token JWT fake retornado pelos endpoints de auth (apenas placeholder). */
export const MOCK_TOKEN = 'mock.jwt.token.foodsafe.dev';

const names = ['Mariana Costa', 'Pedro Alves', 'Júlia Ramos', 'Rafael Lima', 'Beatriz Souza'];
const comments = [
  'Atendimento ótimo e opções claras para quem tem restrição. Voltarei!',
  'Comida deliciosa, mas o lugar estava bem cheio no horário de pico.',
  'Finalmente um lugar onde posso comer sem preocupação. Recomendo demais.',
  'Sabor surpreendente para um cardápio totalmente vegano.',
  'Preço justo e porções generosas. As sobremesas sem lactose são incríveis.',
];

/** Gera avaliações determinísticas por estabelecimento. */
export function buildMockReviews(establishmentId: string): ReviewDTO[] {
  const seed = establishmentId.charCodeAt(establishmentId.length - 1);
  const count = 3 + (seed % 3); // 3..5 reviews
  return Array.from({ length: count }, (_, i) => {
    const idx = (seed + i) % names.length;
    return {
      id: `rev-${establishmentId}-${i}`,
      establishmentId,
      userId: `reviewer-${idx}`,
      userName: names[idx]!,
      userAvatarUrl: `https://i.pravatar.cc/150?img=${(idx + 20) % 70}`,
      rating: 5 - (i % 3),
      comment: comments[idx]!,
      createdAt: new Date(Date.now() - (i + 1) * 3 * 86400000).toISOString(),
    };
  });
}
