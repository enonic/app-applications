import { vi } from 'vite-plus/test';

import type { HttpRequestParams, HttpResponse } from '../../main/resources/types/http-client';

export const request = vi.fn<(params: HttpRequestParams) => HttpResponse>();
