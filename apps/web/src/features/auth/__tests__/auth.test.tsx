
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from '../AuthProvider.js';
import { RequireAuth } from '../../../components/layout/RequireAuth.js';
import { AuthPage } from '../../../pages/AuthPage.js';
import * as supabaseLib from '../../../lib/supabase.js';
import '@testing-library/jest-dom';

vi.mock('../../../lib/supabase.js', () => ({
  getSupabaseClient: vi.fn(),
  isSupabaseClientConfigured: vi.fn(),
}));

const mockGetSession = vi.fn();
const mockOnAuthStateChange = vi.fn();
const mockSignInAnonymously = vi.fn();
const mockUnsubscribe = vi.fn();

const mockClient = {
  auth: {
    getSession: mockGetSession,
    onAuthStateChange: mockOnAuthStateChange,
    signInAnonymously: mockSignInAnonymously,
  },
};

const LocationDisplay = () => {
  const location = useLocation();
  return (
    <div data-testid="location-display">
      {location.pathname}
      {location.search}
    </div>
  );
};

const TestApp = ({ initialEntries = ['/'] }: { initialEntries?: string[] }) => {
  return (
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<div data-testid="public-home">Home</div>} />
          <Route path="/auth" element={<AuthPage />} />
          <Route
            path="/demo"
            element={
              <RequireAuth>
                <div data-testid="protected-demo">Demo</div>
              </RequireAuth>
            }
          />
          <Route
            path="/check"
            element={
              <RequireAuth>
                <div data-testid="protected-check">Check</div>
              </RequireAuth>
            }
          />
          <Route path="*" element={<LocationDisplay />} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
};

describe('Authentication Flow', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    (supabaseLib.getSupabaseClient as any).mockReturnValue(mockClient);

    // Default mock implementation
    mockGetSession.mockResolvedValue({ data: { session: null }, error: null });
    mockOnAuthStateChange.mockReturnValue({
      data: { subscription: { unsubscribe: mockUnsubscribe } },
    });
    mockSignInAnonymously.mockResolvedValue({
      data: { session: { user: { id: '123' } } },
      error: null,
    });
  });

  it('renders public home without redirecting', async () => {
    render(<TestApp initialEntries={['/']} />);
    expect(await screen.findByTestId('public-home')).toBeInTheDocument();
  });

  it('RequireAuth shows loading state initially without redirect flicker', async () => {
    // Delay getSession to simulate loading
    mockGetSession.mockImplementation(
      () =>
        new Promise((resolve) =>
          setTimeout(() => resolve({ data: { session: null }, error: null }), 100),
        ),
    );

    render(<TestApp initialEntries={['/demo']} />);
    expect(screen.getByText('Resolving secure session...')).toBeInTheDocument();
    expect(screen.queryByTestId('protected-demo')).not.toBeInTheDocument();
  });

  it('RequireAuth redirects unauthenticated user to /auth?next=/demo', async () => {
    render(<TestApp initialEntries={['/demo']} />);

    // AuthPage should render because of redirect
    expect(
      await screen.findByRole('heading', { name: 'Enter the evidence workspace' }),
    ).toBeInTheDocument();
  });

  it('RequireAuth renders protected content if authenticated', async () => {
    mockGetSession.mockResolvedValue({ data: { session: { user: { id: '123' } } }, error: null });

    render(<TestApp initialEntries={['/demo']} />);
    expect(await screen.findByTestId('protected-demo')).toBeInTheDocument();
  });

  it('AuthPage explicitly signs in and redirects to safe next parameter', async () => {
    // Setup initial unauthenticated state but capturing the listener
    let authListener: any;
    mockOnAuthStateChange.mockImplementation((callback) => {
      authListener = callback;
      return { data: { subscription: { unsubscribe: mockUnsubscribe } } };
    });

    render(<TestApp initialEntries={['/auth?next=/demo']} />);

    const button = await screen.findByRole('button', { name: 'Continue securely' });
    expect(button).not.toBeDisabled();

    // Click sign in
    fireEvent.click(button);

    // Button should be disabled during auth to prevent duplicate clicks
    expect(button).toBeDisabled();
    expect(button).toHaveTextContent('Preparing secure workspace...');

    // Simulate successful auth state change
    authListener('SIGNED_IN', { user: { id: '123' } });

    // Should redirect to /demo
    expect(await screen.findByTestId('protected-demo')).toBeInTheDocument();
    expect(mockSignInAnonymously).toHaveBeenCalledOnce();
  });

  it('AuthPage handles failed anonymous sign-in', async () => {
    mockSignInAnonymously.mockResolvedValue({
      data: { session: null },
      error: { message: 'Sign in failed' },
    });

    render(<TestApp initialEntries={['/auth']} />);
    const button = await screen.findByRole('button', { name: 'Continue securely' });

    fireEvent.click(button);

    // Error message should appear
    expect(await screen.findByText('Sign in failed')).toBeInTheDocument();

    // Button should be re-enabled
    expect(button).not.toBeDisabled();
    expect(button).toHaveTextContent('Continue securely');
  });

  it('cleans up auth subscription on unmount', () => {
    const { unmount } = render(<TestApp />);
    unmount();
    expect(mockUnsubscribe).toHaveBeenCalledOnce();
  });

  it('AuthPage redirects to /demo if already authenticated', async () => {
    mockGetSession.mockResolvedValue({ data: { session: { user: { id: '123' } } }, error: null });

    render(<TestApp initialEntries={['/auth']} />);

    // Will redirect to fallback /demo because next is empty and we are authenticated
    expect(await screen.findByTestId('protected-demo')).toBeInTheDocument();
  });
});
