import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/**
 * Oriz Reader build presets: the app name and Android package that let it
 * install next to the official Readest app, the default OPDS catalogs, and
 * Hardcover on by default. No preset may carry a credential.
 */

vi.mock('@/hooks/useTranslation', () => ({ useTranslation: () => (s: string) => s }));

import { POPULAR_CATALOGS } from '@/app/opds/components/CatalogManager';
import { DEFAULT_HARDCOVER_SETTINGS } from '@/services/constants';

const appRoot = path.resolve(__dirname, '../..');
const read = (rel: string) => readFileSync(path.join(appRoot, rel), 'utf-8');

describe('Oriz Reader identity', () => {
  it('is named Oriz Reader', () => {
    const conf = JSON.parse(read('src-tauri/tauri.conf.json')) as { productName: string };
    expect(conf.productName).toBe('Oriz Reader');
  });

  it('installs as in.oriz.reader and keeps the Kotlin namespace the JNI symbols use', () => {
    const gradle = read('src-tauri/gen/android/app/build.gradle.kts');
    expect(gradle).toMatch(/^\s*applicationId = "in\.oriz\.reader"\r?$/m);
    expect(gradle).toMatch(/^\s*namespace = "com\.bilingify\.readest"\r?$/m);
  });
});

describe('Oriz Reader OPDS presets', () => {
  const urls = POPULAR_CATALOGS.map((c) => c.url);

  it.each([
    'https://books.chirag127.com/opds',
    'https://m.gutenberg.org/ebooks.opds/',
    'https://standardebooks.org/feeds/opds',
    'https://archive.org/services/opds/',
  ])('offers %s', (url) => {
    expect(urls).toContain(url);
  });

  it('lists Oriz Books first', () => {
    expect(POPULAR_CATALOGS[0]!.url).toBe('https://books.chirag127.com/opds');
  });

  it('carries no credentials', () => {
    for (const catalog of POPULAR_CATALOGS) {
      expect(catalog.username).toBeUndefined();
      expect(catalog.password).toBeUndefined();
      expect(catalog.accessToken).toBeUndefined();
    }
  });
});

describe('Oriz Reader Hardcover preset', () => {
  it('is on by default with no token', () => {
    expect(DEFAULT_HARDCOVER_SETTINGS.enabled).toBe(true);
    expect(DEFAULT_HARDCOVER_SETTINGS.accessToken).toBe('');
    expect(DEFAULT_HARDCOVER_SETTINGS.oauth).toBeUndefined();
  });
});
