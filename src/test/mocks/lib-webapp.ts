import { vi } from 'vite-plus/test';

export const hasWebapp = vi.fn<(params: { application: string }) => boolean>();
