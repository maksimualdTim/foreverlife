import type { Metadata } from 'next';

import TelegramEntry from '@/features/telegram/telegram-entry';

export const metadata: Metadata = {
  title: 'Forever Life',
  robots: { index: false, follow: false },
};

/**
 * The Telegram Mini App entry (the URL configured in BotFather and in the
 * bot's menu button). It opens the personal cabinet, never the website.
 */
export default function Page() {
  return <TelegramEntry />;
}
