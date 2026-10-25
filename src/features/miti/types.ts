/** MITI learning module: shapes returned by the Laravel API. */

export type MitiSection = 'learning' | 'media';

export type MitiLanguage = 'ru' | 'uz' | 'kk';

export type RankCode =
  | 'none'
  | 'partner'
  | 'leader'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'ruby'
  | 'emerald'
  | 'brilliant'
  | 'prime';

/** Rank values -1 (none) … 9 (prime) and their codes. */
export const RANKS: Array<{ value: number; code: RankCode }> = [
  { value: -1, code: 'none' },
  { value: 0, code: 'partner' },
  { value: 1, code: 'leader' },
  { value: 2, code: 'bronze' },
  { value: 3, code: 'silver' },
  { value: 4, code: 'gold' },
  { value: 5, code: 'platinum' },
  { value: 6, code: 'ruby' },
  { value: 7, code: 'emerald' },
  { value: 8, code: 'brilliant' },
  { value: 9, code: 'prime' },
];

export type Paginated<T> = {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  links: Array<{ url: string | null; label: string; active: boolean }>;
};

export type VideoProgress = {
  watched_seconds: number;
  completed: boolean;
  completed_at: string | null;
  percent: number;
};

export type MitiVideo = {
  id: number;
  title: string;
  description: string | null;
  duration_seconds: number;
  sort_order: number;
  thumbnail_url: string | null;
  progress: VideoProgress | null;
  can_access?: boolean;
  section?: MitiSection;
  category_id?: number;
  category_title?: string;
};

export type MitiCategory = {
  id: number;
  section: MitiSection;
  language: MitiLanguage;
  title: string;
  description: string | null;
  preview_url: string | null;
  required_rank: number;
  required_rank_code: RankCode;
  current_rank: number;
  current_rank_code: RankCode;
  can_access: boolean;
  videos_count: number;
  total_duration_seconds: number;
  completed_videos_count: number;
  watched_seconds: number;
  progress_percent: number;
};

export type Playback = {
  video_id: number;
  category_id: number;
  title: string;
  description: string | null;
  player_url: string;
  expires_at: number;
  duration_seconds: number;
  watched_seconds: number;
  completed: boolean;
};

export type FirstStep = {
  id: number;
  title: string;
  description: string | null;
  sort_order: number;
  completed: boolean;
  video: (MitiVideo & { section: MitiSection }) | null;
};

export type FirstSteps = {
  items: FirstStep[];
  total: number;
  completed: number;
  percent: number;
};

export type MaterialCategory = {
  id: number;
  language: MitiLanguage;
  title: string;
  description: string | null;
  required_rank: number;
  materials_count: number;
};

export type Material = {
  id: number;
  title: string;
  description: string | null;
  original_filename: string;
  file_extension: string;
  mime_type: string;
  file_size: number;
};

export type NewsItem = {
  id: number;
  language: MitiLanguage;
  title: string;
  preview_url: string | null;
  excerpt: string;
  content?: string;
  published_at: string | null;
};

export type MitiEvent = {
  id: number;
  language: MitiLanguage;
  title: string;
  event_type: 'online' | 'offline';
  starts_at: string;
  join_url: string | null;
};

export type Overview = {
  language: MitiLanguage;
  languages: MitiLanguage[];
  rank: number;
  rank_code: RankCode;
  first_steps: { total: number; completed: number; percent: number };
  continue_watching: Array<
    MitiVideo & { section: MitiSection; category_id: number; category_title: string }
  >;
  events: MitiEvent[];
  news: NewsItem[];
};

export type TranslationVersion = {
  id: number;
  language: MitiLanguage;
  title: string;
};
