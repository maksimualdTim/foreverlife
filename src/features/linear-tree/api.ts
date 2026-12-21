import { api } from '@/lib/api/client';

import type { LinearTreeResponse } from './types';

/** The deepest level the API returns in one request. */
export const LINEAR_TREE_MAX_DEPTH = 5;

/** The first levels are opened on load; deeper ones load on demand. */
export const LINEAR_TREE_INITIAL_DEPTH = 3;

export async function getLinearTree(
  publicId: string | null,
  depth: number,
): Promise<LinearTreeResponse> {
  const query = new URLSearchParams({ depth: String(depth) });

  if (publicId) {
    query.set('public_id', publicId);
  }

  return api.get<LinearTreeResponse>(`tree/linear?${query.toString()}`);
}
