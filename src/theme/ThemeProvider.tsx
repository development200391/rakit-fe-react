import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export interface RakitThemeTokens {
  primary?: string;
  primaryFg?: string;
  accent?: string;
  accentHover?: string;
  accentFg?: string;
  bg?: string;
  surface?: string;
  surfaceMuted?: string;
  text?: string;
  textMuted?: string;
  border?: string;
  radius?: string;
  fontSans?: string;
}

export type ColorMode = 'light' | 'dark';

interface RakitThemeContextValue {
  mode: ColorMode;
  setMode: (mode: ColorMode) => void;
  toggleMode: () => void;
  theme: RakitThemeTokens;
}

const RakitThemeContext = createContext<RakitThemeContextValue | null>(null);

export interface RakitThemeProviderProps {
  theme?: RakitThemeTokens;
  defaultMode?: ColorMode;
  children: React.ReactNode;
}

const TOKEN_CSS_MAP: Record<keyof RakitThemeTokens, string> = {
  primary: '--rakit-primary',
  primaryFg: '--rakit-primary-fg',
  accent: '--rakit-accent',
  accentHover: '--rakit-accent-hover',
  accentFg: '--rakit-accent-fg',
  bg: '--rakit-bg',
  surface: '--rakit-surface',
  surfaceMuted: '--rakit-surface-muted',
  text: '--rakit-text',
  textMuted: '--rakit-text-muted',
  border: '--rakit-border',
  radius: '--rakit-radius',
  fontSans: '--rakit-font-sans',
};

/**
 * Penyedia tema berbasis CSS Variables agar satu komponen `@rakit/fe-react`
 * dapat dipakai lintas produk (MejaQ, ERP, dll.) dengan override warna instan.
 */
export function RakitThemeProvider({
  theme = {},
  defaultMode = 'light',
  children,
}: RakitThemeProviderProps) {
  const [mode, setMode] = useState<ColorMode>(defaultMode);

  const inlineStyle = useMemo(() => {
    const vars: Record<string, string> = {};
    for (const [key, cssVar] of Object.entries(TOKEN_CSS_MAP)) {
      const value = theme[key as keyof RakitThemeTokens];
      if (value) {
        vars[cssVar] = value;
      }
    }
    return vars as React.CSSProperties;
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', mode === 'dark');
  }, [mode]);

  const value = useMemo<RakitThemeContextValue>(
    () => ({
      mode,
      setMode,
      toggleMode: () => setMode((prev) => (prev === 'light' ? 'dark' : 'light')),
      theme,
    }),
    [mode, theme],
  );

  return (
    <RakitThemeContext.Provider value={value}>
      <div
        data-rakit-theme={mode}
        className={mode === 'dark' ? 'dark' : undefined}
        style={inlineStyle}
      >
        {children}
      </div>
    </RakitThemeContext.Provider>
  );
}

export function useRakitTheme(): RakitThemeContextValue {
  const ctx = useContext(RakitThemeContext);
  if (!ctx) {
    throw new Error('useRakitTheme harus dipanggil di dalam <RakitThemeProvider>');
  }
  return ctx;
}
