'use client';

import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '@/lib/brandData';
import { scrollToSection } from '@/lib/scrollStore';
import type { ActId, CanVariant } from '@/types/showcase';

export interface SiteHeaderProps {
  variant: CanVariant;
  onVariantChange: (variant: CanVariant) => void;
  activeAct: ActId;
}

interface HeaderTheme {
  surface: 'crimson' | 'light' | 'dark';
  barClass: string;
  drawerClass: string;
  linkClass: string;
  activeLinkClass: string;
  capsuleClass: string;
  activePillClass: string;
  inactivePillClass: string;
  menuButtonClass: string;
}

const HEADER_THEMES: Record<ActId, HeaderTheme> = {
  hero: {
    surface: 'crimson',
    barClass: 'bg-[#C40008] text-white border-b border-white/30',
    drawerClass: 'bg-[#C40008] text-white border-b-2 border-white/40',
    linkClass: 'text-white border-b-2 border-transparent hover:border-white/80',
    activeLinkClass: 'text-white border-b-2 border-white',
    capsuleClass: 'bg-[#111111] border border-white/75',
    activePillClass: 'bg-white text-[#111111]',
    inactivePillClass: 'bg-transparent text-white hover:bg-white/15',
    menuButtonClass: 'bg-[#111111] text-white border-2 border-white/80 hover:bg-[#0B0B0D]',
  },
  closing: {
    surface: 'crimson',
    barClass: 'bg-[#C40008] text-white border-b border-white/30',
    drawerClass: 'bg-[#C40008] text-white border-b-2 border-white/40',
    linkClass: 'text-white border-b-2 border-transparent hover:border-white/80',
    activeLinkClass: 'text-white border-b-2 border-white',
    capsuleClass: 'bg-[#111111] border border-white/75',
    activePillClass: 'bg-white text-[#111111]',
    inactivePillClass: 'bg-transparent text-white hover:bg-white/15',
    menuButtonClass: 'bg-[#111111] text-white border-2 border-white/80 hover:bg-[#0B0B0D]',
  },
  craft: {
    surface: 'light',
    barClass: 'bg-[#FAF7F2] text-[#111111] border-b border-[#111111]/20',
    drawerClass: 'bg-[#FAF7F2] text-[#111111] border-b-2 border-[#111111]/30',
    linkClass: 'text-[#111111] border-b-2 border-transparent hover:border-[#B80007]',
    activeLinkClass: 'text-[#B80007] border-b-2 border-[#B80007]',
    capsuleClass: 'bg-white border border-[#111111]',
    activePillClass: 'bg-[#111111] text-white',
    inactivePillClass: 'bg-transparent text-[#111111] hover:bg-[#FAF7F2]',
    menuButtonClass: 'bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#111111] hover:text-white',
  },
  'zero-sugar': {
    surface: 'dark',
    barClass: 'bg-[#0B0B0D] text-white border-b border-white/20',
    drawerClass: 'bg-[#0B0B0D] text-white border-b-2 border-white/30',
    linkClass: 'text-white border-b-2 border-transparent hover:border-[#FF545A]',
    activeLinkClass: 'text-[#FF545A] border-b-2 border-[#FF545A]',
    capsuleClass: 'bg-[#0B0B0D] border border-[#D0CEC9]',
    activePillClass: 'bg-white text-[#111111]',
    inactivePillClass: 'bg-transparent text-white hover:bg-white/15',
    menuButtonClass: 'bg-[#0B0B0D] text-white border-2 border-[#D0CEC9] hover:border-white',
  },
  'studio-lab': {
    surface: 'light',
    barClass: 'bg-white text-[#111111] border-b border-[#111111]/20',
    drawerClass: 'bg-white text-[#111111] border-b-2 border-[#111111]/30',
    linkClass: 'text-[#111111] border-b-2 border-transparent hover:border-[#B80007]',
    activeLinkClass: 'text-[#B80007] border-b-2 border-[#B80007]',
    capsuleClass: 'bg-white border border-[#111111]',
    activePillClass: 'bg-[#111111] text-white',
    inactivePillClass: 'bg-transparent text-[#111111] hover:bg-[#FAF7F2]',
    menuButtonClass: 'bg-white text-[#111111] border-2 border-[#111111] hover:bg-[#111111] hover:text-white',
  },
};

export function SiteHeader({
  variant,
  onVariantChange,
  activeAct,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const theme = HEADER_THEMES[activeAct];

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    closeDrawer = false,
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    if (closeDrawer) {
      setMenuOpen(false);
    }
    scrollToSection(href);
  };

  const handleCloseDrawer = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  return (
    <header
      data-surface={theme.surface}
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${theme.barClass}`}
    >
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => {
            setMenuOpen(false);
            scrollToSection('#hero');
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center px-1 font-display text-base font-extrabold tracking-tight touch-manipulation sm:text-lg"
        >
          <span translate="no">Coca-Cola</span>
          <span className="ml-1.5 font-normal opacity-90">355</span>
        </button>

        <nav
          aria-label="Primary sections"
          className="hidden items-center gap-3 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const isActive = link.href === `#${activeAct}`;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'location' : undefined}
                onClick={(event) => handleAnchorClick(event, link.href)}
                className={`inline-flex min-h-[44px] items-center px-3 text-sm font-semibold transition-colors duration-150 touch-manipulation ${
                  isActive ? theme.activeLinkClass : theme.linkClass
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div
            role="group"
            aria-label="Select Coca-Cola variant"
            className={`hidden items-center gap-1 rounded-full p-1 sm:inline-flex ${theme.capsuleClass}`}
          >
            <button
              type="button"
              aria-pressed={variant === 'original'}
              onClick={() => onVariantChange('original')}
              className={`inline-flex min-h-[40px] items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors duration-150 touch-manipulation lg:min-h-[38px] ${
                variant === 'original' ? theme.activePillClass : theme.inactivePillClass
              }`}
            >
              Original
            </button>
            <button
              type="button"
              aria-pressed={variant === 'zero'}
              onClick={() => onVariantChange('zero')}
              className={`inline-flex min-h-[40px] items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors duration-150 touch-manipulation lg:min-h-[38px] ${
                variant === 'zero' ? theme.activePillClass : theme.inactivePillClass
              }`}
            >
              Zero Sugar
            </button>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-3.5 text-sm font-semibold transition-colors duration-150 touch-manipulation md:hidden ${theme.menuButtonClass}`}
          >
            Menu
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="mobile-nav-drawer"
          className={`overscroll-contain px-4 pb-5 pt-3 md:hidden ${theme.drawerClass}`}
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            <div className="flex items-center justify-between gap-2 border-b border-current/20 pb-2">
              <span className="text-sm font-semibold">Navigate Chapters</span>
              <button
                type="button"
                onClick={handleCloseDrawer}
                className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg px-3 text-sm font-semibold transition-colors duration-150 touch-manipulation ${theme.menuButtonClass}`}
              >
                Close
              </button>
            </div>

            <nav aria-label="Mobile sections" className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const isActive = link.href === `#${activeAct}`;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={(event) => handleAnchorClick(event, link.href, true)}
                    className={`inline-flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-semibold transition-colors duration-150 touch-manipulation ${
                      isActive ? theme.activeLinkClass : theme.linkClass
                    }`}
                  >
                    <span>{link.label}</span>
                    {isActive ? <span className="text-xs font-semibold">(Current)</span> : null}
                  </a>
                );
              })}
            </nav>

            <div className="border-t border-current/20 pt-3 sm:hidden">
              <p className="mb-2 text-sm font-semibold">Can Variant</p>
              <div
                role="group"
                aria-label="Select Coca-Cola variant"
                className={`grid grid-cols-2 gap-2 rounded-full p-1 ${theme.capsuleClass}`}
              >
                <button
                  type="button"
                  aria-pressed={variant === 'original'}
                  onClick={() => onVariantChange('original')}
                  className={`min-h-[44px] rounded-full px-3 text-sm font-semibold transition-colors duration-150 touch-manipulation ${
                    variant === 'original' ? theme.activePillClass : theme.inactivePillClass
                  }`}
                >
                  Original
                </button>
                <button
                  type="button"
                  aria-pressed={variant === 'zero'}
                  onClick={() => onVariantChange('zero')}
                  className={`min-h-[44px] rounded-full px-3 text-sm font-semibold transition-colors duration-150 touch-manipulation ${
                    variant === 'zero' ? theme.activePillClass : theme.inactivePillClass
                  }`}
                >
                  Zero Sugar
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
