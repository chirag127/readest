// @vitest-environment happy-dom
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import type { SystemSettings } from '@/types/settings';
import { useSettingsStore } from '@/store/settingsStore';

/**
 * Oriz Reader prefills the self-hosted Grimmory server URL when none is saved.
 * Only the URL: the username and password stay empty.
 */

vi.mock('@tauri-apps/plugin-os', () => ({ type: vi.fn(async () => 'linux') }));
vi.mock('@/context/EnvContext', () => ({
  useEnv: () => ({ envConfig: {}, appService: null }),
}));
vi.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => (key: string) => key,
}));

import GrimmoryForm from '@/components/settings/integrations/GrimmoryForm';

const withGrimmory = (grimmory: Record<string, unknown>) =>
  useSettingsStore.setState({
    settings: {
      grimmory: { enabled: false, password: '', ...grimmory },
    } as unknown as SystemSettings,
    saveSettings: vi.fn(async () => {}),
  } as never);

afterEach(() => cleanup());

describe('GrimmoryForm preset', () => {
  test('prefills https://grimmory.chirag127.com and no credentials when no server is saved', () => {
    withGrimmory({ serverUrl: '', username: '' });
    render(<GrimmoryForm onBack={vi.fn()} />);
    expect((screen.getByLabelText('Server URL') as HTMLInputElement).value).toBe(
      'https://grimmory.chirag127.com',
    );
    expect((screen.getByPlaceholderText('Your Username') as HTMLInputElement).value).toBe('');
    expect((screen.getByPlaceholderText('Your Password') as HTMLInputElement).value).toBe('');
  });

  test('keeps a server URL the user already saved', () => {
    withGrimmory({ serverUrl: 'https://books.example.com', username: 'alice' });
    render(<GrimmoryForm onBack={vi.fn()} />);
    expect((screen.getByLabelText('Server URL') as HTMLInputElement).value).toBe(
      'https://books.example.com',
    );
  });
});
