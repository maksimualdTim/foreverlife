import { api } from '@/lib/api/client';

import type { TransferRecipientResponse } from '../types';

export async function searchRecipients(
  query: string,
  signal: AbortSignal,
): Promise<TransferRecipientResponse> {
  return api.get<TransferRecipientResponse>(
    'balance/recipients',
    { q: query },
    { signal },
  );
}
