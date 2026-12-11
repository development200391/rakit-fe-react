import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppShell, RakitThemeProvider } from '../src';

describe('AppShell topbar on narrow screens (v0.4.1)', () => {
  it('lets the left slot shrink so its text can truncate, and keeps the right slot whole', () => {
    render(
      <RakitThemeProvider>
        <AppShell
          brand={<span>MejaQ</span>}
          navItems={[{ key: 'menu', label: 'Menu', active: true }]}
          topbarLeft={<p className="truncate">Warung Mie Nusantara Demo Cabang Sangat Panjang</p>}
          topbarRight={<button type="button">Keluar</button>}
        >
          <p>Isi</p>
        </AppShell>
      </RakitThemeProvider>,
    );

    // jsdom has no layout engine, so the flex contract is asserted through its classes.
    const left = screen.getByText(/Warung Mie Nusantara/).parentElement;
    expect(left).toHaveClass('min-w-0', 'flex-1');
    const right = screen.getByRole('button', { name: 'Keluar' }).parentElement;
    expect(right).toHaveClass('shrink-0');
  });
});
