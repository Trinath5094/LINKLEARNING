'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Resource } from '@/lib/types';
import DashboardClient from '@/components/dashboard-client';
import Loader from '@/components/loader';
import { collection, query, orderBy } from 'firebase/firestore';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const resourcesQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, 'users', user.uid, 'resources'),
      orderBy('createdAt', 'desc')
    );
  }, [firestore, user]);

  const { data: resources, isLoading: dataLoading } =
    useCollection<Resource>(resourcesQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || dataLoading || !user) {
    return <Loader />;
  }

  return (
    <DashboardClient initialResources={resources || []} userId={user.uid} />
  );
}
