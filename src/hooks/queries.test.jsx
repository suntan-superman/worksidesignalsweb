import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDashboardSummary } from './queries';
import { dashboardAPI } from '../services/api-client';

vi.mock('../services/api-client', () => ({
  dashboardAPI: { getSummary: vi.fn() }, alertsAPI: {}, sensorsAPI: {}, aiAPI: {}, signalsAPI: {},
}));

describe('production dashboard data', () => {
  it('reads the API when mock mode has not been explicitly enabled', async () => {
    const data = { healthScore: 37, activeSensors: 2 };
    dashboardAPI.getSummary.mockResolvedValueOnce(data);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result, unmount } = renderHook(() => useDashboardSummary('tenant-a'), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(dashboardAPI.getSummary).toHaveBeenCalledOnce();
    expect(result.current.data).toEqual(data);
    unmount();
    client.clear();
  });
});
