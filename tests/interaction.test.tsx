import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '@/app/page';
import { CAMERA_PRESETS } from '@/lib/brandData';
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

describe('Coca-Cola 3D showcase interactions', () => {
  beforeAll(async () => {
    await import('@/components/scene/CanStage');
  }, 30000);

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    resetScrollStore();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    resetScrollStore();
  });

  afterAll(async () => {
    // Allow GSAP ScrollTrigger's 34ms internal _sync timer to settle before jsdom teardown
    await new Promise((resolve) => setTimeout(resolve, 60));
  });

  it('switches the active variant across Hero, ZeroSugarAct, and ClosingAct when selecting Zero Sugar', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const header = screen.getByRole('banner');
    const heroHeading = screen.getByRole('heading', { level: 1 });
    const zeroSection = document.getElementById('zero-sugar') as HTMLElement;
    const closingSection = document.getElementById('closing') as HTMLElement;

    expect(heroHeading).toHaveTextContent('Original Taste.');
    expect(
      within(zeroSection).getByRole('columnheader', { name: 'Original Taste (Active)' }),
    ).toBeInTheDocument();
    expect(
      within(zeroSection).getByRole('columnheader', { name: 'Zero Sugar' }),
    ).toBeInTheDocument();
    expect(closingSection).toHaveTextContent('Active Variant: Coca-Cola Original Taste');

    const headerZeroButton = within(header).getByRole('button', { name: 'Zero Sugar' });
    await user.click(headerZeroButton);

    expect(headerZeroButton).toHaveAttribute('aria-pressed', 'true');
    expect(heroHeading).toHaveTextContent('Zero Sugar.');
    expect(
      within(zeroSection).getByRole('columnheader', { name: 'Zero Sugar (Active)' }),
    ).toBeInTheDocument();
    expect(
      within(zeroSection).getByRole('columnheader', { name: 'Original Taste' }),
    ).toBeInTheDocument();
    expect(closingSection).toHaveTextContent('Active Variant: Coca-Cola Zero Sugar');

    const heroSwitchButton = screen.getByRole('button', {
      name: 'Try Original Taste',
    });
    await user.click(heroSwitchButton);

    expect(heroHeading).toHaveTextContent('Original Taste.');
    expect(
      within(zeroSection).getByRole('columnheader', { name: 'Original Taste (Active)' }),
    ).toBeInTheDocument();
    expect(closingSection).toHaveTextContent('Active Variant: Coca-Cola Original Taste');
  });

  it('syncs Chilled Condensation toggle aria-pressed state across Act 3 and Act 4', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const zeroSection = document.getElementById('zero-sugar') as HTMLElement;
    const studioSection = document.getElementById('studio-lab') as HTMLElement;

    const act3Toggle = within(zeroSection).getByRole('button', {
      name: /Chilled Condensation:/i,
    });
    const act4Toggle = within(studioSection).getByRole('button', {
      name: /Frost:/i,
    });

    expect(act3Toggle).toHaveAttribute('aria-pressed', 'true');
    expect(act3Toggle).toHaveTextContent('Chilled Condensation: On');
    expect(act4Toggle).toHaveAttribute('aria-pressed', 'true');
    expect(act4Toggle).toHaveTextContent('Frost: On');

    await user.click(act3Toggle);

    expect(act3Toggle).toHaveAttribute('aria-pressed', 'false');
    expect(act3Toggle).toHaveTextContent('Chilled Condensation: Off');
    expect(act4Toggle).toHaveAttribute('aria-pressed', 'false');
    expect(act4Toggle).toHaveTextContent('Frost: Off');

    await user.click(act4Toggle);

    expect(act3Toggle).toHaveAttribute('aria-pressed', 'true');
    expect(act3Toggle).toHaveTextContent('Chilled Condensation: On');
    expect(act4Toggle).toHaveAttribute('aria-pressed', 'true');
    expect(act4Toggle).toHaveTextContent('Frost: On');
  });

  it('updates scrollStore.activePreset and live status caption when clicking Chilled Top', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const studioSection = document.getElementById('studio-lab') as HTMLElement;
    const crownPreset = CAMERA_PRESETS.find((preset) => preset.id === 'crown');
    expect(crownPreset).toBeDefined();

    const crownButton = within(studioSection).getByRole('button', {
      name: 'Chilled Top',
    });
    expect(crownButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(crownButton);

    expect(scrollStore.activePreset).toBe('crown');
    expect(crownButton).toHaveAttribute('aria-pressed', 'true');

    const liveCaption = studioSection.querySelector('[aria-live="polite"]');
    expect(liveCaption).not.toBeNull();
    expect(liveCaption).toHaveTextContent(crownPreset!.description);
  });

  it('rotates left/right via keyboard buttons and resets orbit and active preset on Reset View', async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    const studioSection = document.getElementById('studio-lab') as HTMLElement;
    const crownButton = within(studioSection).getByRole('button', {
      name: 'Chilled Top',
    });
    const rotateRightButton = within(studioSection).getByRole('button', {
      name: 'Rotate Right',
    });
    const rotateLeftButton = within(studioSection).getByRole('button', {
      name: 'Rotate Left',
    });
    const resetViewButton = within(studioSection).getByRole('button', {
      name: 'Reset View',
    });

    await user.click(crownButton);
    expect(scrollStore.activePreset).toBe('crown');
    expect(crownButton).toHaveAttribute('aria-pressed', 'true');

    const initialYaw = scrollStore.manualYawOffset;
    await user.click(rotateRightButton);
    const yawAfterRight = scrollStore.manualYawOffset;
    expect(yawAfterRight).toBeGreaterThan(initialYaw);

    await user.click(rotateLeftButton);
    await user.click(rotateLeftButton);
    const yawAfterLeft = scrollStore.manualYawOffset;
    expect(yawAfterLeft).toBeLessThan(yawAfterRight);
    expect(yawAfterLeft).toBeLessThan(0);

    scrollStore.manualPitchOffset = 0.42;

    await user.click(resetViewButton);

    expect(scrollStore.manualYawOffset).toBe(0);
    expect(scrollStore.manualPitchOffset).toBe(0);
    expect(scrollStore.activePreset).toBeNull();
    expect(crownButton).toHaveAttribute('aria-pressed', 'false');
  });
});
