import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { loginUser } from '../services/auth';

vi.mock('../services/auth', () => ({ loginUser: vi.fn() }));

describe('LoginPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders the public sign-in page and copyright without crashing', () => {
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    expect(screen.getByRole('heading', { name: 'Workside Signals' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
    expect(screen.getByText('Workside Software')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /forgot password/i })).toHaveAttribute('href', '/forgot-password');
  });

  it('shows a recoverable authentication failure', async () => {
    loginUser.mockRejectedValueOnce({ code: 'auth/invalid-credential' });
    render(<MemoryRouter><LoginPage /></MemoryRouter>);
    fireEvent.change(screen.getByPlaceholderText('you@example.com'), { target: { value: 'operator@example.com' } });
    fireEvent.change(document.querySelector('input[type="password"]'), { target: { value: 'incorrect-password' } });
    fireEvent.submit(screen.getByRole('button', { name: /sign in/i }).closest('form'));
    await waitFor(() => expect(screen.getByText('The email or password you entered is incorrect.')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /sign in/i })).toBeEnabled();
  });
});
