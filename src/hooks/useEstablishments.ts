/**
 * Hooks de estabelecimentos via React Query (equivalente a corrotinas com
 * estado de loading/error/success de um ViewModel).
 */
import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type { Establishment } from '@/models/Establishment';
import { establishmentService, type NearbyResult } from '@/services/establishment.service';
import { queryKeys } from '@/services/queryClient';
import type { CreateEstablishmentPayload, DietaryOption, GeoLocation } from '@/types/establishment.types';

const PAGE_SIZE = 10;

/**
 * Lista paginada (infinite scroll) de estabelecimentos próximos.
 * @param location coordenada de referência
 * @param filters restrições ativas
 * @param search busca textual
 */
export function useNearbyEstablishments(
  location: GeoLocation,
  filters: DietaryOption[],
  search: string,
) {
  return useInfiniteQuery({
    queryKey: queryKeys.establishments.nearby(location, filters, search),
    queryFn: ({ pageParam }) =>
      establishmentService.getNearby({
        lat: location.latitude,
        lng: location.longitude,
        dietary: filters,
        search,
        page: pageParam,
        pageSize: PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (lastPage: NearbyResult) =>
      lastPage.hasMore ? lastPage.page + 1 : undefined,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    retry: 2,
  });
}

/** Achata as páginas do infinite query em uma única lista de modelos. */
export function flattenEstablishments(
  pages: NearbyResult[] | undefined,
): Establishment[] {
  return pages?.flatMap((page) => page.items) ?? [];
}

/** Detalhe de um estabelecimento. */
export function useEstablishment(id: string) {
  return useQuery({
    queryKey: queryKeys.establishments.detail(id),
    queryFn: () => establishmentService.getById(id),
    enabled: !!id,
  });
}

/** Mutation de cadastro de estabelecimento. */
export function useCreateEstablishment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEstablishmentPayload) =>
      establishmentService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.establishments.all });
    },
  });
}
