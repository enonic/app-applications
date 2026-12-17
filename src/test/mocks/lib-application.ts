import { vi } from 'vite-plus/test';

export const isLocalApplication = vi.fn<(params: { application: string }) => boolean>();
