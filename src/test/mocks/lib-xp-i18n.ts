import { vi } from 'vite-plus/test';

export const getPhrases =
  vi.fn<(locale: string | string[], bundles?: string[]) => Record<string, string>>();
