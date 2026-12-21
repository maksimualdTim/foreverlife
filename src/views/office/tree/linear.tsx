'use client';

import { useSession } from '@/lib/session/context';
import { LinearTree } from '@/features/linear-tree/components/linear-tree';

export default function LinearTreePage() {
  const { user } = useSession();

  return user?.publicId ? (
    <LinearTree currentUserPublicId={user.publicId} />
  ) : null;
}
