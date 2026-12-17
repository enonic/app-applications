import type { ApiUrlParams } from '@enonic-types/lib-portal';
import { vi } from 'vite-plus/test';

export const apiUrl = vi.fn<(params: ApiUrlParams) => string>();
