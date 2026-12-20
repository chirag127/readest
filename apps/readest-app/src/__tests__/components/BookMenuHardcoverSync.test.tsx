import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DEFAULT_SYSTEM_SETTINGS } from '@/services/constants';
import { useBookDataStore } from '@/store/bookDataStore';
import { useReaderStore } from '@/store/readerStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useSidebarStore } from '@/store/sidebarStore';

vi.mock('@/helpers/settings', () => ({ saveViewSettings: vi.fn() }));
vi.mock('@/context/EnvContext', () => ({ useEnv: () => ({ envConfig: {} }) }));
vi.mock('@/hooks/useTranslation', () => ({ useTranslation: () => (key: string) => key }));
vi.mock('@/app/reader/hooks/useBooksManager', () => ({
  default: () => ({ openParallelView: vi.fn() }),
}));

// eslint-disable-next-line import/first
import BookMenu from '@/app/reader/components/sidebar/BookMenu';

/**
 * Hardcover is on by default in the Oriz Reader build. Its sync submenu only
 * works with a token, so it shows only once the user has connected.
 */

const setHardcover = (hardcover: object) => {
  (useSettingsStore.setState as unknown as (state: unknown) => void)({
    settings: { ...DEFAULT_SYSTEM_SETTINGS, hardcover },
  });
};

beforeEach(() => {
  (useReaderStore.setState as unknown as (state: unknown) => void)({
    bookKeys: ['book1'],
    viewStates: { book1: { viewSettings: {} } },
  });
  (useBookDataStore.setState as unknown as (state: unknown) => void)({
    booksData: { book1: { id: 'book1', book: null, file: null, config: null, bookDoc: {} } },
  });
  useSidebarStore.setState({ sideBarBookKey: 'book1' });
});

afterEach(() => {
  cleanup();
});

describe('BookMenu Hardcover Sync', () => {
  it('is hidden when Hardcover is enabled without a token', () => {
    setHardcover({ enabled: true, accessToken: '', lastSyncedAt: 0 });
    render(<BookMenu />);
    expect(screen.queryByText('Hardcover Sync')).toBeNull();
  });

  it('is shown when Hardcover is enabled with a token', () => {
    setHardcover({ enabled: true, accessToken: 'tok', lastSyncedAt: 0 });
    render(<BookMenu />);
    expect(screen.queryByText('Hardcover Sync')).not.toBeNull();
  });
});
