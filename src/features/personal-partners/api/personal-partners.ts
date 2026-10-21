import { api } from '@/lib/api/client';

import type {
  PersonalPartnersParams,
  PersonalPartnersResponse,
} from '../types';

export async function getPersonalPartners({
  page,
  perPage,
  query = '',
}: PersonalPartnersParams): Promise<PersonalPartnersResponse> {
  const params = new URLSearchParams({
    page: String(page),

    per_page: String(perPage),
  });

  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    params.set('q', normalizedQuery);
  }

  return api.get<PersonalPartnersResponse>(`partners?${params.toString()}`);
}
