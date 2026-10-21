import { api } from '@/lib/api/client';

export type SponsorSearchItem = {
  id: number;

  publicId: string;

  firstName: string;
  lastName: string;

  phone: string;

  market: 'UZ' | 'KZ';
};

type SponsorResponse = {
  data: SponsorSearchItem[];
};

export async function searchSponsors(
  search: string,
  signal?: AbortSignal,
): Promise<SponsorSearchItem[]> {
  const payload = await api.get<SponsorResponse>(
    'register/sponsors',
    { search },
    { signal },
  );

  return payload.data;
}
