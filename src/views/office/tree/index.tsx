'use client';

import { useSession } from '@/lib/session/context';
import { BinaryTree } from '@/features/tree/components/binary-tree';
import { TreeNotPlaced } from '@/features/tree/components/tree-not-placed';

type Props = {
  placed: boolean;
};

export default function TreePage({ placed }: Props) {
  const { user } = useSession();
  const publicId = user?.publicId;

  return (
    <>
      {!placed ? (
        <TreeNotPlaced />
      ) : publicId ? (
        <BinaryTree currentUserPublicId={publicId} />
      ) : null}
    </>
  );
}
