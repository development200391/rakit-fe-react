import React, { useState } from 'react';
import { Menu, Moon, PanelLeftClose, PanelLeftOpen, Sun, X } from 'lucide-react';
import { useRakitTheme } from '../../theme/ThemeProvider';
import { cn } from '../../utils/cn';

export interface NavItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  active?: boolean;
  badge?: React.ReactNode;
  onClick?: () => void;
  href?: string;
}

export interface AppShellProps {
  brand: React.ReactNode;
  navItems: NavItem[];
  topbarLeft?: React.ReactNode;
  topbarRight?: React.ReactNode;
  sidebarFooter?: React.ReactNode;
  showThemeToggle?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Kerangka layout dashboard SaaS (Sidebar collapsible, Topbar, mobile drawer, & theme switcher).
 */
export function AppShell({
  brand,
  navItems,
  topbarLeft,
  topbarRight,
  sidebarFooter,
  showThemeToggle = true,
  children,
  className,
}: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Aman jika dipakai di luar RakitThemeProvider sekalipun
  let themeControls: { mode: 'light' | 'dark'; toggleMode: () => void } | null = null;
  try {
    const ctx = useRakitTheme();
    themeControls = { mode: ctx.mode, toggleMode: ctx.toggleMode };
  } catch {
    themeControls = null;
  }

  const renderNav = (isCollapsed: boolean) => (
    <nav aria-label="Navigasi utama" className="flex flex-1 flex-col gap-1 p-3">
      {navItems.map((item) => {
        const classes = cn(
          'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer',
          item.active
            ? 'bg-[var(--rakit-accent)] text-[var(--rakit-accent-fg)] shadow-xs'
            : 'text-[var(--rakit-text-muted)] hover:bg-[var(--rakit-surface-muted)] hover:text-[var(--rakit-text)]',
          isCollapsed && 'justify-center px-2',
        );

        const content = (
          <>
            {item.icon && <span className="shrink-0">{item.icon}</span>}
            {!isCollapsed && <span className="flex-1 truncate text-left">{item.label}</span>}
            {!isCollapsed && item.badge}
          </>
        );

        if (item.href) {
          return (
            <a
              key={item.key}
              href={item.href}
              aria-current={item.active ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className={classes}
            >
              {content}
            </a>
          );
        }

        return (
          <button
            key={item.key}
            type="button"
            aria-current={item.active ? 'page' : undefined}
            onClick={() => {
              item.onClick?.();
              setMobileOpen(false);
            }}
            className={classes}
          >
            {content}
          </button>
        );
      })}
    </nav>
  );

  return (
    <div
      className={cn(
        'flex min-h-screen bg-[var(--rakit-bg)] text-[var(--rakit-text)]',
        className,
      )}
    >
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden md:flex flex-col border-r border-[var(--rakit-border)] bg-[var(--rakit-surface)] transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-[var(--rakit-border)] px-4">
          <div className="min-w-0 overflow-hidden">{brand}</div>
          <button
            type="button"
            aria-label={collapsed ? 'Lebarkan sidebar' : 'Ciutkan sidebar'}
            onClick={() => setCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-[var(--rakit-text-muted)] hover:bg-[var(--rakit-surface-muted)]"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNav(collapsed)}

        {sidebarFooter && !collapsed && (
          <div className="border-t border-[var(--rakit-border)] p-3">{sidebarFooter}</div>
        )}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-[var(--rakit-surface)] shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-[var(--rakit-border)] px-4">
              {brand}
              <button
                type="button"
                aria-label="Tutup menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-[var(--rakit-text-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNav(false)}
            {sidebarFooter && (
              <div className="border-t border-[var(--rakit-border)] p-3">{sidebarFooter}</div>
            )}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-2 border-b border-[var(--rakit-border)] bg-[var(--rakit-surface)]/90 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-[var(--rakit-text-muted)] hover:bg-[var(--rakit-surface-muted)] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            {/* `min-w-0` di wadah ini membuat `truncate` pada topbarLeft bekerja di layar sempit. */}
            {topbarLeft}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {showThemeToggle && themeControls && (
              <button
                type="button"
                aria-label="Ubah mode tema"
                onClick={themeControls.toggleMode}
                className="rounded-lg p-2 text-[var(--rakit-text-muted)] hover:bg-[var(--rakit-surface-muted)] hover:text-[var(--rakit-text)] cursor-pointer"
              >
                {themeControls.mode === 'dark' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
            )}
            {topbarRight}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
