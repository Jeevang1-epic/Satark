
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App.js';
import * as supabaseLib from './lib/supabase.js';
import '@testing-library/jest-dom';

vi.mock('./lib/supabase.js', () => ({
  getSupabaseClient: vi.fn(),
  isSupabaseClientConfigured: vi.fn(),
}));

describe('App Root', () => {
  it('renders correct team name "The Nothing" and ensures "P-Well" is absent', () => {
    (supabaseLib.getSupabaseClient as any).mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
        onAuthStateChange: vi
          .fn()
          .mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }),
      },
    });

    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    // Verify correct team name exists
    expect(screen.getByText(/Team The Nothing/i)).toBeInTheDocument();

    // Verify incorrect team name is completely absent
    expect(screen.queryByText(/P-Well/i)).not.toBeInTheDocument();
  });
});
