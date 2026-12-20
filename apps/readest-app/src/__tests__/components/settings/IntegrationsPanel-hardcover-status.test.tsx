// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Hardcover is on by default in the Oriz Reader build, before any token is
 * entered. The row must report a connection only when a token exists.
 */

const state = vi.hoisted(() => ({ hardcover: {} as Record<string, unknown> }));

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ envConfig: {}, appService: { isDesktopApp: true } }),
}));
vi.mock('@/context/AuthContext', () => ({ useAuth: () => ({ user: null }) }));
vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (s: string, o?: Record<string, unknown>) =>
    s.replace(/\{\{(\w+)\}\}/g, (_m, k) => String(o?.[k] ?? '')),
}));
vi.mock('@/hooks/useQuotaStats', () => ({
  useQuotaStats: () => ({ userProfilePlan: 'free', customizationPurchased: false }),
}));
vi.mock('@/store/settingsStore', () => ({
  useSettingsStore: () => ({
    settings: { hardcover: state.hardcover },
    requestedSubPage: null,
    setRequestedSubPage: vi.fn(),
  }),
}));
vi.mock('@/services/sync/dataFlow/connectors', () => ({ getFlowConnectors: () => [] }));
vi.mock('@/services/environment', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/environment')>()),
  isTauriAppPlatform: () => true,
  isWebAppPlatform: () => false,
}));
vi.mock('@/app/opds/components/CatalogManager', () => ({ CatalogManager: () => null }));

import IntegrationsPanel from '@/components/settings/IntegrationsPanel';

afterEach(() => {
  cleanup();
});

const hardcoverRowText = () => screen.getByRole('button', { name: /Hardcover/ }).textContent;

describe('IntegrationsPanel Hardcover status', () => {
  it('says not connected when enabled without a token', () => {
    state.hardcover = { enabled: true, accessToken: '', lastSyncedAt: 0 };
    render(<IntegrationsPanel />);
    expect(hardcoverRowText()).toContain('Not connected');
  });

  it('says connected when enabled with a token', () => {
    state.hardcover = { enabled: true, accessToken: 'tok', lastSyncedAt: 0 };
    render(<IntegrationsPanel />);
    expect(hardcoverRowText()).not.toContain('Not connected');
    expect(hardcoverRowText()).toContain('Connected');
  });
});
