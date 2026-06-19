import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { palletApi, reportApi, inventoryApi, logApi } from '../api/client';

export const queryKeys = {
  available: ['pallets', 'available'],
  issued: ['pallets', 'issued'],
  ageing: ['pallets', 'ageing'],
  inventory: ['inventory'],
  logs: ['logs'],
};

export function useAvailablePallets() {
  return useQuery({
    queryKey: queryKeys.available,
    queryFn: palletApi.getAvailable,
  });
}

export function useIssuedPallets() {
  return useQuery({
    queryKey: queryKeys.issued,
    queryFn: reportApi.issued,
  });
}

export function useAgeingReport() {
  return useQuery({
    queryKey: queryKeys.ageing,
    queryFn: reportApi.ageing,
  });
}

export function useInventory() {
  return useQuery({
    queryKey: queryKeys.inventory,
    queryFn: inventoryApi.get,
  });
}

export function useActivityLogs(filters = {}) {
  return useQuery({
    queryKey: [...queryKeys.logs, filters],
    queryFn: () => logApi.get(filters),
  });
}

function invalidateAll(queryClient) {
  queryClient.invalidateQueries({ queryKey: ['pallets'] });
  queryClient.invalidateQueries({ queryKey: queryKeys.inventory });
  queryClient.invalidateQueries({ queryKey: queryKeys.logs });
}

export function useCreatePallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: palletApi.create,
    onSuccess: () => invalidateAll(queryClient),
  });
}

export function useIssuePallet() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ palletId, issuanceDate }) =>
      palletApi.issue(palletId, issuanceDate),
    onSuccess: () => invalidateAll(queryClient),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.logs });
    },
  });
}
