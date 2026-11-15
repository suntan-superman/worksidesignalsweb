import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './AuthContext';
import apiClient from '../services/api-client';

const state = vi.hoisted(() => ({ callback: null }));
vi.mock('../services/auth', () => ({
  subscribeToAuthState: vi.fn(callback => { state.callback = callback; return () => {}; }),
  logoutUser: vi.fn(async () => state.callback(null)),
}));
vi.mock('../services/api-client', () => ({ default: { defaults: { headers: { common: {} } } } }));

function Consumer() {
  const { getEffectiveTenantId, switchTenant, logout } = useAuth();
  return <><output data-testid="tenant">{getEffectiveTenantId() || 'none'}</output><button onClick={() => switchTenant('tenant-b')}>Switch</button><button onClick={logout}>Logout</button></>;
}
function setup() {
  const client = new QueryClient();
  render(<QueryClientProvider client={client}><AuthProvider><Consumer /></AuthProvider></QueryClientProvider>);
  return client;
}
async function signIn(role) {
  await act(async () => state.callback({ getIdTokenResult: async () => ({ claims: { role, tenantId: 'tenant-a' } }) }));
}

describe('tenant and session isolation', () => {
  beforeEach(() => { apiClient.defaults.headers.common = {}; state.callback = null; });
  it('changes the request tenant and clears previous tenant data for super-admins', async () => {
    const client = setup();
    await signIn('super-admin');
    client.setQueryData(['sensors', 'tenant-a'], ['previous tenant data']);
    fireEvent.click(screen.getByText('Switch'));
    expect(screen.getByTestId('tenant')).toHaveTextContent('tenant-b');
    expect(apiClient.defaults.headers.common['X-Active-Tenant']).toBe('tenant-b');
    expect(client.getQueryData(['sensors', 'tenant-a'])).toBeUndefined();
  });
  it('does not let ordinary users send an override tenant', async () => {
    setup();
    await signIn('tenant-user');
    fireEvent.click(screen.getByText('Switch'));
    expect(screen.getByTestId('tenant')).toHaveTextContent('tenant-a');
    expect(apiClient.defaults.headers.common['X-Active-Tenant']).toBeUndefined();
  });
  it('clears cached data and request tenant after logout', async () => {
    const client = setup();
    await signIn('super-admin');
    client.setQueryData(['sensors'], ['private data']);
    fireEvent.click(screen.getByText('Logout'));
    await waitFor(() => expect(screen.getByTestId('tenant')).toHaveTextContent('none'));
    expect(client.getQueryData(['sensors'])).toBeUndefined();
    expect(apiClient.defaults.headers.common['X-Active-Tenant']).toBeUndefined();
  });
});
