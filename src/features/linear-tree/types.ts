import type { PartnerStatus } from '../partner-status/types';

/** A partner of the linear (sponsorship) tree, GET /tree/linear. */
export type LinearTreeNode = {
  publicId: string;
  firstName: string;
  lastName: string;
  status: PartnerStatus;
  isActive: boolean;
  /** PV bought by the partner in the current period. */
  personalPv: string;
  /** PV of the partner (when active) and every active member of their team. */
  teamPv: string;
  partnersCount: number;
  /** Depth below the tree root. */
  level: number;
  /** Children are loaded (or there are none). */
  isExpanded: boolean;
  children: LinearTreeNode[];
};

export type PoolTier = PartnerStatus & {
  rank: number;
  /** PV each of the three largest branches must reach. */
  minimum: string;
  /** Share of the company PV, %. */
  rate: string;
  statusReached: boolean;
  /** How many of the three largest branches reach the minimum. */
  branchesReached: number;
  qualified: boolean;
};

export type PoolProgress = {
  periodStart: string;
  periodEnd: string;
  isActive: boolean;
  status: PartnerStatus;
  branchesRequired: number;
  largestBranches: string[];
  tiers: PoolTier[];
};

export type LinearTreeResponse = {
  tree: LinearTreeNode;
  pool: PoolProgress;
};

export type LinearTreeViewMode = 'tree' | 'list';
