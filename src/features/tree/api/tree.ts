import { api } from '@/lib/api/client';
import { normalizeTreeNode } from '../lib/normalize-tree';

import type {
  PartnerTreeNode,
  TreePlacementTarget,
  TreeSearchResult,
} from '../types';

import type { TreeApiNode } from './types';

type TreeResponse = {
  tree: TreeApiNode;
};

type TreeSearchResponse = {
  items: TreeSearchResult[];
};

async function getJson<T>(path: string): Promise<T> {
  return api.get<T>(path);
}

export async function getTree(
  publicId: string,
  depth = 3,
): Promise<PartnerTreeNode> {
  const query = new URLSearchParams({
    public_id: publicId,

    depth: String(depth),
  });

  const response = await getJson<TreeResponse>(
    `tree/subtree?${query.toString()}`,
  );

  return normalizeTreeNode(response.tree);
}

export async function searchTreePartners(
  query: string,
): Promise<TreeSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: '20',
  });

  const response = await getJson<TreeSearchResponse>(
    `tree/search?${params.toString()}`,
  );

  return response.items;
}

export async function getAvailableTreePartners(
  query = '',
  page = 1,
): Promise<
  TreeSearchResponse & { meta: { current_page: number; last_page: number } }
> {
  const params = new URLSearchParams({
    q: query,
    page: String(page),
    per_page: '30',
  });
  return getJson(`tree/available?${params.toString()}`);
}

export async function placeTreePartner(
  target: TreePlacementTarget,
  partnerPublicId: string,
): Promise<PartnerTreeNode> {
  const payload = await api.post<TreeResponse>('tree/placements', {
    partner_public_id: partnerPublicId,
    parent_public_id: target.parentPublicId,
    side: target.side,
  });

  return normalizeTreeNode(payload.tree);
}
