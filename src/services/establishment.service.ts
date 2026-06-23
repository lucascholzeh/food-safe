/**
 * Serviço REST de estabelecimentos. Converte DTOs da API em modelos {@link Establishment}.
 */
import { Establishment } from '@/models/Establishment';
import type {
  ApiResponse,
  EstablishmentListResponse,
  NearbyQuery,
} from '@/types/api.types';
import type {
  CreateEstablishmentPayload,
  EstablishmentDTO,
} from '@/types/establishment.types';
import { api } from './api';

export interface NearbyResult {
  items: Establishment[];
  page: number;
  hasMore: boolean;
  total: number;
}

class EstablishmentService {
  /** GET /establishments — lista próximos com filtros/paginação. */
  async getNearby(query: NearbyQuery): Promise<NearbyResult> {
    const { data } = await api.get<EstablishmentListResponse>('/establishments', {
      params: {
        lat: query.lat,
        lng: query.lng,
        radius: query.radius,
        'dietary[]': query.dietary,
        search: query.search,
        page: query.page ?? 1,
        pageSize: query.pageSize ?? 10,
      },
    });
    return {
      items: data.data.map((dto) => new Establishment(dto)),
      page: data.page,
      hasMore: data.hasMore,
      total: data.total,
    };
  }

  /** GET /establishments/:id — detalhe. */
  async getById(id: string): Promise<Establishment> {
    const { data } = await api.get<ApiResponse<EstablishmentDTO>>(`/establishments/${id}`);
    return new Establishment(data.data);
  }

  /** POST /establishments — cadastra novo estabelecimento. */
  async create(payload: CreateEstablishmentPayload): Promise<Establishment> {
    const { data } = await api.post<ApiResponse<EstablishmentDTO>>(
      '/establishments',
      payload,
    );
    return new Establishment(data.data);
  }
}

export const establishmentService = new EstablishmentService();
