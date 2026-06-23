/**
 * Dados de mock — 15 estabelecimentos com coordenadas reais de Criciúma, SC.
 * Consumidos por axios-mock-adapter (src/services/api.ts) enquanto não há backend.
 */
import type { EstablishmentDTO } from '@/types/establishment.types';

export const mockEstablishments: EstablishmentDTO[] = [
  {
    id: 'est-001',
    name: 'Bem Dita Mistura',
    type: 'cafe',
    description:
      'Cafeteria e confeitaria 100% sem glúten e sem lactose. Bolos, doces e salgados feitos na casa com ingredientes cuidadosamente selecionados.',
    address: 'R. Cel. Pedro Benedet, 165 — Centro, Criciúma, SC',
    latitude: -28.6769,
    longitude: -49.3703,
    phone: '+55 48 3433-1122',
    dietaryOptions: ['gluten_free', 'lactose_free'],
    rating: 4.8,
    totalReviews: 312,
    imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800',
    menuItems: [
      { id: 'mi-001', name: 'Bolo de Chocolate sem Glúten', description: 'Cobertura de brigadeiro sem lactose', price: 16.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-002', name: 'Coxinha sem Glúten', description: 'Massa de batata, recheio de frango', price: 9.5, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-003', name: 'Café com Leite Vegetal', description: 'Leite de aveia ou amêndoa', price: 11.0, dietaryOptions: ['gluten_free', 'lactose_free', 'dairy_free'] },
    ],
  },
  {
    id: 'est-002',
    name: 'Sabores do Campo',
    type: 'cafe',
    description:
      'Café colonial e restaurante especializado em comida sem glúten e sem lactose. Ambiente acolhedor próximo ao Colégio Michel.',
    address: 'R. Joaquim Nabuco, 1148 — Michel, Criciúma, SC',
    latitude: -28.6812,
    longitude: -49.3756,
    phone: '+55 48 3437-8899',
    dietaryOptions: ['gluten_free', 'lactose_free', 'dairy_free'],
    rating: 4.6,
    totalReviews: 198,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
    menuItems: [
      { id: 'mi-004', name: 'Café Colonial Especial', description: 'Pães, bolos e geleias sem glúten', price: 49.9, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-005', name: 'Torta de Frango sem Glúten', price: 18.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-006', name: 'Suco Natural da Estação', price: 12.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
    ],
  },
  {
    id: 'est-003',
    name: 'GOOKI Gostosuras Saudáveis',
    type: 'restaurant',
    description:
      'Restaurante e cafeteria no bairro Stella Maris com pratos deliciosos sem glúten e sem lactose. Destaque para o risoto caprese e a moqueca vegana.',
    address: 'Av. Osvaldo Teixeira, 510 — Stella Maris, Criciúma, SC',
    latitude: -28.6628,
    longitude: -49.3891,
    phone: '+55 48 3435-4477',
    dietaryOptions: ['gluten_free', 'lactose_free', 'vegan'],
    rating: 4.9,
    totalReviews: 447,
    imageUrl: 'https://images.unsplash.com/photo-1466637574441-749b8f19452f?w=800',
    menuItems: [
      { id: 'mi-007', name: 'Risoto Caprese', description: 'Arroz arbóreo, tomate seco, manjericão e mozzarella vegana', price: 52.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-008', name: 'Moqueca Vegana', description: 'Banana-da-terra, leite de coco e coentro', price: 48.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free', 'lactose_free'] },
      { id: 'mi-009', name: 'Bowl de Proteínas', description: 'Quinoa, grão-de-bico e legumes grelhados', price: 38.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
    ],
  },
  {
    id: 'est-004',
    name: 'Ana Terra Café Store',
    type: 'cafe',
    description:
      'Café contemporâneo no City Center com opções veganas, sem glúten e brunch de fim de semana. Mais de 500 tipos de café especial.',
    address: 'Av. Centenário, 2468 — City Center, Criciúma, SC',
    latitude: -28.6743,
    longitude: -49.3628,
    phone: '+55 48 3444-5566',
    dietaryOptions: ['vegan', 'gluten_free', 'lactose_free'],
    rating: 4.7,
    totalReviews: 523,
    imageUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800',
    menuItems: [
      { id: 'mi-010', name: 'Torrada com Pasta de Amendoim', price: 19.0, dietaryOptions: ['vegan', 'dairy_free'] },
      { id: 'mi-011', name: 'Cappuccino Vegetal', description: 'Leite de aveia batido na hora', price: 14.0, dietaryOptions: ['vegan', 'lactose_free', 'dairy_free'] },
      { id: 'mi-012', name: 'Panqueca de Banana sem Glúten', price: 26.0, dietaryOptions: ['gluten_free', 'vegan', 'dairy_free'] },
    ],
  },
  {
    id: 'est-005',
    name: 'Café Cultura Criciúma',
    type: 'cafe',
    description:
      'Rede de cafés especiais com menu ampliado de opções veganas e vegetarianas. Leites vegetais, descafeinado e doces sem lactose disponíveis.',
    address: 'R. Henrique Lage, 294 — Centro, Criciúma, SC',
    latitude: -28.6782,
    longitude: -49.3681,
    phone: '+55 48 3433-7700',
    dietaryOptions: ['vegan', 'lactose_free', 'dairy_free'],
    rating: 4.5,
    totalReviews: 287,
    imageUrl: 'https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=800',
    menuItems: [
      { id: 'mi-013', name: 'Flat White com Leite Vegetal', description: 'Opções: aveia, amêndoa ou coco', price: 16.0, dietaryOptions: ['vegan', 'lactose_free', 'dairy_free'] },
      { id: 'mi-014', name: 'Bolo de Laranja sem Lactose', price: 14.0, dietaryOptions: ['lactose_free'] },
      { id: 'mi-015', name: 'Sanduíche Natural Vegano', description: 'Pão integral, homus e legumes', price: 22.0, dietaryOptions: ['vegan', 'dairy_free'] },
    ],
  },
  {
    id: 'est-006',
    name: 'Boleria Bolo de Mãe',
    type: 'cafe',
    description:
      'Confeitaria artesanal com opções integral, sem lactose e sem glúten. Bolos de aniversário personalizados para celíacos e intolerantes.',
    address: 'R. São Paulo, 740 — São Luiz, Criciúma, SC',
    latitude: -28.6854,
    longitude: -49.3712,
    phone: '+55 48 3437-2233',
    dietaryOptions: ['gluten_free', 'lactose_free'],
    rating: 4.6,
    totalReviews: 174,
    imageUrl: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800',
    menuItems: [
      { id: 'mi-016', name: 'Bolo de Cenoura sem Glúten e sem Lactose', price: 15.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-017', name: 'Brownie de Cacau sem Glúten', price: 13.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-018', name: 'Bolo Integral de Banana', price: 12.0, dietaryOptions: ['dairy_free', 'lactose_free'] },
    ],
  },
  {
    id: 'est-007',
    name: 'Natural Fit Restaurante',
    type: 'restaurant',
    description:
      'Self-service saudável com identificação de restrições alimentares em todos os pratos. Opções veganas, sem glúten e sem lactose no buffet diário.',
    address: 'Av. Centenário, 1580 — Comerciário, Criciúma, SC',
    latitude: -28.6798,
    longitude: -49.3649,
    phone: '+55 48 3433-6644',
    dietaryOptions: ['gluten_free', 'lactose_free', 'vegan', 'dairy_free'],
    rating: 4.4,
    totalReviews: 389,
    imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800',
    menuItems: [
      { id: 'mi-019', name: 'Buffet por Quilo', description: 'Mais de 25 opções identificadas por restrição alimentar', price: 69.9, dietaryOptions: ['gluten_free', 'lactose_free', 'vegan', 'dairy_free'] },
      { id: 'mi-020', name: 'Sopa do Dia (vegana)', price: 18.0, dietaryOptions: ['vegan', 'dairy_free', 'gluten_free'] },
    ],
  },
  {
    id: 'est-008',
    name: 'Quintal Verde Criciúma',
    type: 'restaurant',
    description:
      'Restaurante vegetariano e vegano com cardápio inspirado na culinária brasileira. Feijoada de cogumelos aos sábados é o prato mais pedido.',
    address: 'R. Cel. Marcos Rovaris, 877 — Centro, Criciúma, SC',
    latitude: -28.6771,
    longitude: -49.3699,
    phone: '+55 48 3444-1188',
    dietaryOptions: ['vegan', 'dairy_free', 'lactose_free'],
    rating: 4.7,
    totalReviews: 261,
    imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800',
    menuItems: [
      { id: 'mi-021', name: 'Feijoada de Cogumelos', description: 'Cogumelo shiitake e portobello, acompanhos de couve e farofa', price: 54.0, dietaryOptions: ['vegan', 'dairy_free', 'gluten_free'] },
      { id: 'mi-022', name: 'Escondidinho de Mandioca com Jackfruit', price: 42.0, dietaryOptions: ['vegan', 'dairy_free', 'lactose_free', 'gluten_free'] },
      { id: 'mi-023', name: 'Caipirinha de Frutas Silvestres', price: 22.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
    ],
  },
  {
    id: 'est-009',
    name: 'Gastrobar Próspera',
    type: 'bar',
    description:
      'Bar e restaurante no coração do bairro Próspera com petiscos sem glúten, cervejas artesanais e caipirinhas de frutas frescas.',
    address: 'R. Vitório Gasperin, 330 — Próspera, Criciúma, SC',
    latitude: -28.6921,
    longitude: -49.3547,
    phone: '+55 48 3437-9900',
    dietaryOptions: ['gluten_free', 'lactose_free'],
    rating: 4.3,
    totalReviews: 198,
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800',
    menuItems: [
      { id: 'mi-024', name: 'Porção de Mandioca Frita', price: 35.0, dietaryOptions: ['gluten_free', 'vegan', 'dairy_free'] },
      { id: 'mi-025', name: 'Tábua de Frios sem Lactose', description: 'Embutidos e queijos veganos selecionados', price: 62.0, dietaryOptions: ['lactose_free', 'gluten_free'] },
      { id: 'mi-026', name: 'Cerveja Artesanal Local', price: 18.0, dietaryOptions: ['gluten_free'] },
    ],
  },
  {
    id: 'est-010',
    name: 'Cantina da Nona Fit',
    type: 'restaurant',
    description:
      'Cozinha italiana adaptada com massas frescas sem glúten e molhos sem lactose. Tradição italiana criciúmense com culinária inclusiva.',
    address: 'R. Santos Dumont, 444 — Michel, Criciúma, SC',
    latitude: -28.6835,
    longitude: -49.3771,
    phone: '+55 48 3437-3355',
    dietaryOptions: ['gluten_free', 'lactose_free'],
    rating: 4.5,
    totalReviews: 312,
    imageUrl: 'https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=800',
    menuItems: [
      { id: 'mi-027', name: 'Nhoque de Batata sem Glúten', description: 'Ao sugo de tomates frescos', price: 46.0, dietaryOptions: ['gluten_free', 'lactose_free', 'vegan'] },
      { id: 'mi-028', name: 'Lasanha sem Glúten', description: 'Massa de arroz com molho bolonhesa', price: 52.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
      { id: 'mi-029', name: 'Tiramisù sem Lactose', price: 24.0, dietaryOptions: ['lactose_free', 'gluten_free'] },
    ],
  },
  {
    id: 'est-011',
    name: 'Verde Vida Sucos e Saladas',
    type: 'restaurant',
    description:
      'Restaurante de alimentação saudável com sucos prensados a frio, bowls e saladas. Tudo identificado para celíacos, veganos e intolerantes.',
    address: 'Av. Universitária, 1105 — Universitário, Criciúma, SC',
    latitude: -28.6681,
    longitude: -49.3622,
    phone: '+55 48 3433-8877',
    dietaryOptions: ['vegan', 'gluten_free', 'dairy_free', 'lactose_free'],
    rating: 4.6,
    totalReviews: 223,
    imageUrl: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=800',
    menuItems: [
      { id: 'mi-030', name: 'Bowl Detox', description: 'Spirulina, banana, morango e granola sem glúten', price: 32.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
      { id: 'mi-031', name: 'Suco Verde Prensado', description: 'Couve, gengibre, limão e maçã verde', price: 18.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
      { id: 'mi-032', name: 'Salada Proteica', description: 'Mix de folhas, quinoa, grão-de-bico e molho de tahine', price: 38.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
    ],
  },
  {
    id: 'est-012',
    name: 'Pizzaria Mamma Libre',
    type: 'restaurant',
    description:
      'Pizzaria com massa sem glúten e opção de queijo vegano. Tradição italiana de Criciúma com inclusão alimentar.',
    address: 'R. Presidente Getúlio Vargas, 750 — Centro, Criciúma, SC',
    latitude: -28.6759,
    longitude: -49.3714,
    phone: '+55 48 3444-2299',
    dietaryOptions: ['gluten_free', 'lactose_free', 'vegan'],
    rating: 4.4,
    totalReviews: 276,
    imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
    menuItems: [
      { id: 'mi-033', name: 'Pizza Marguerita (massa sem glúten)', description: 'Molho de tomate, mozzarella vegana e manjericão', price: 62.0, dietaryOptions: ['gluten_free', 'vegan', 'lactose_free'] },
      { id: 'mi-034', name: 'Pizza Portuguesa sem Lactose', description: 'Presunto, ovo caipira e azeitonas', price: 68.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
    ],
  },
  {
    id: 'est-013',
    name: 'Bar da Praça Nereu',
    type: 'bar',
    description:
      'Bar tradicional na Praça Nereu Ramos com petiscos veganos e drinques naturais. Clima descontraído e boa programação cultural.',
    address: 'Praça Nereu Ramos, 120 — Centro, Criciúma, SC',
    latitude: -28.6763,
    longitude: -49.3688,
    phone: '+55 48 3433-5511',
    dietaryOptions: ['vegan', 'dairy_free', 'lactose_free'],
    rating: 4.2,
    totalReviews: 154,
    imageUrl: 'https://images.unsplash.com/photo-1424847651672-bf20a4b0982b?w=800',
    menuItems: [
      { id: 'mi-035', name: 'Guacamole Artesanal com Nachos de Milho', price: 32.0, dietaryOptions: ['vegan', 'dairy_free', 'gluten_free'] },
      { id: 'mi-036', name: 'Espetinho de Legumes Grelhados', price: 24.0, dietaryOptions: ['vegan', 'dairy_free', 'gluten_free'] },
      { id: 'mi-037', name: 'Gin Tônica com Frutas Vermelhas', price: 28.0, dietaryOptions: ['vegan', 'gluten_free'] },
    ],
  },
  {
    id: 'est-014',
    name: 'Casa do Pão Saudável',
    type: 'cafe',
    description:
      'Padaria artesanal com pães de fermentação natural, opções sem glúten e sem lactose. Cafés especiais e brunch nos fins de semana.',
    address: 'R. Sete de Setembro, 890 — Pio Corrêa, Criciúma, SC',
    latitude: -28.6747,
    longitude: -49.3663,
    phone: '+55 48 3437-4411',
    dietaryOptions: ['gluten_free', 'dairy_free', 'lactose_free'],
    rating: 4.5,
    totalReviews: 187,
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=800',
    menuItems: [
      { id: 'mi-038', name: 'Pão de Fermentação Natural sem Glúten', price: 22.0, dietaryOptions: ['gluten_free', 'dairy_free', 'vegan'] },
      { id: 'mi-039', name: 'Croissant sem Lactose', price: 14.0, dietaryOptions: ['lactose_free'] },
      { id: 'mi-040', name: 'Brunch Especial de Domingo', description: 'Seleção de pães, geleias e ovos caipiras', price: 45.0, dietaryOptions: ['gluten_free', 'lactose_free'] },
    ],
  },
  {
    id: 'est-015',
    name: 'Empório Orgânico Criciúma',
    type: 'restaurant',
    description:
      'Empório e restaurante com produtos orgânicos, alimentos naturais e refeições veganas. Referência em alimentação consciente no sul de Santa Catarina.',
    address: 'R. Felipe Schmidt, 245 — Centro, Criciúma, SC',
    latitude: -28.6776,
    longitude: -49.3695,
    phone: '+55 48 3444-7788',
    dietaryOptions: ['vegan', 'gluten_free', 'dairy_free', 'lactose_free'],
    rating: 4.8,
    totalReviews: 341,
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800',
    menuItems: [
      { id: 'mi-041', name: 'Prato do Dia Vegano', description: 'Proteína vegetal, arroz integral e legumes orgânicos', price: 39.9, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
      { id: 'mi-042', name: 'Açaí com Granola sem Glúten', price: 28.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free'] },
      { id: 'mi-043', name: 'Vitamina de Frutas com Leite de Castanha', price: 16.0, dietaryOptions: ['vegan', 'gluten_free', 'dairy_free', 'lactose_free'] },
    ],
  },
];

/** Localização padrão (centro de Criciúma, SC) usada como fallback quando sem GPS. */
export const DEFAULT_LOCATION = { latitude: -28.6769, longitude: -49.3703 };

/**
 * Enquanto não há backend e usamos dados mock de Criciúma, fixamos a localização
 * do usuário no centro de Criciúma e ignoramos o GPS do dispositivo. Sem isso, o
 * emulador (e celulares fora de Criciúma) jogariam o mapa para longe dos
 * estabelecimentos. Trocar para `false` quando quisermos voltar a usar o GPS real.
 */
export const USE_FIXED_LOCATION = true;
