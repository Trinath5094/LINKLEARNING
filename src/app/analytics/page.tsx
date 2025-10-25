'use client';

import { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Resource } from '@/lib/types';
import AnalyticsClient from '@/components/analytics-client';
import Loader from '@/components/loader';
import { collection, query, where } from 'firebase/firestore';

export default function AnalyticsPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const resourcesQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(collection(firestore, 'users', user.uid, 'resources'));
  }, [firestore, user]);
  
  const { data: resources, isLoading: dataLoading } = useCollection<Resource>(resourcesQuery);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);


  if (isUserLoading || dataLoading || !user) {
    return <Loader />;
  }

  return <AnalyticsClient resources={resources || []} />;
}
