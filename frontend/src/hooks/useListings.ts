import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { listingsApi } from '../api';

export function useListings(filters: Record<string, any>) {
  return useInfiniteQuery({
    queryKey: ['listings', filters],
    queryFn: ({ pageParam }) => {
      // Strip any existing cursor from filters and use standard pageParam if exists
      const { cursor, ...cleanFilters } = filters;
      return listingsApi.search({ ...cleanFilters, cursor: pageParam || undefined });
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.next_cursor || undefined,
  });
}

export function useListing(id: string) {
  return useQuery({
    queryKey: ['listing', id],
    queryFn: () => listingsApi.getById(id),
    enabled: !!id,
  });
}
