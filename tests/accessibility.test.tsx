import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '@/app/page';
import { CanStage } from '@/components/scene/CanStage';
import { WEBGL_FALLBACK_MESSAGE } from '@/components/scene/SceneErrorBoundary';
import { NAV_LINKS } from '@/lib/brandData';
import { scrollStore } from '@/lib/scrollStore';

function resetScrollStore(): void {
  scrollStore.progress = 0;
  scrollStore.velocity = 0;
  scrollStore.activeAct = 'hero';
  scrollStore.labInteractive = false;
  scrollStore.manualYawOffset = 0;
  scrollStore.manualPitchOffset = 0;
  scrollStore.activePreset = null;
}

describe('Coca-Cola 3D showcase accessibility and resilience', () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    resetScrollStore();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    resetScrollStore();
  });

  it('renders CanFallbackVisual with fallback status notice and Retry 3D View when WebGL is unavailable (R-27)', async () => {
    const user = userEvent.setup();
    render(<CanStage variant="original" frosted={true} activeAct="hero" />);

    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent(WEBGL_FALLBACK_MESSAGE);
    expect(status).toHaveTextContent(
      'Interactive 3D view unavailable on this device. Showing static studio preview.',
    );

    const fallbackImage = screen.getByRole('img', {
      name: /Static studio preview of a 355 mL Coca-Cola Original Taste aluminum can/i,
    });
    expect(fallbackImage).toBeInTheDocument();

    const retryButton = screen.getByRole('button', { name: 'Retry 3D View' });
    expect(retryButton).toBeInTheDocument();

    await user.click(retryButton);
    expect(screen.getByRole('status')).toHaveTextContent(WEBGL_FALLBACK_MESSAGE);
  });

  it('opens the mobile Menu drawer with aria-expanded="true" and closes it cleanly on Escape (R-32)', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const menuButton = screen.getByRole('button', { name: 'Menu' });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('mobile-nav-drawer')).toBeNull();

    await user.click(menuButton);

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
    const drawer = document.getElementById('mobile-nav-drawer');
    expect(drawer).not.toBeNull();
    expect(within(drawer!).getByText('Navigate Chapters')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    expect(document.getElementById('mobile-nav-drawer')).toBeNull();
    expect(menuButton).toHaveFocus();
  });

  it('matches every navbar link href to an actual section ID in the rendered DOM (R-24)', () => {
    render(<HomePage />);

    const primaryNav = screen.getByRole('navigation', { name: 'Primary sections' });
    const navAnchors = within(primaryNav).getAllByRole('link');
    expect(navAnchors).toHaveLength(NAV_LINKS.length);

    const renderedHrefs = navAnchors.map((anchor) => anchor.getAttribute('href'));
    expect(renderedHrefs).toEqual(['#craft', '#zero-sugar', '#studio-lab']);

    for (const anchor of navAnchors) {
      const href = anchor.getAttribute('href');
      expect(href).toBeTruthy();
      expect(href!.startsWith('#')).toBe(true);
      const targetId = href!.slice(1);
      const targetElement = document.getElementById(targetId);
      expect(targetElement).not.toBeNull();
    }
  });

  it('renders zero em dashes anywhere in visible page textContent (R-02)', async () => {
    const { container } = render(<HomePage />);

    await screen.findByText(WEBGL_FALLBACK_MESSAGE);

    const fullText = container.textContent ?? '';
    expect(fullText.length).toBeGreaterThan(200);
    expect(fullText).not.toContain('\u2014');
    expect(fullText).not.toContain(' -- ');
  });
});
