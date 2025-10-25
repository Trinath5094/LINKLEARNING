'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { getResources } from '@/lib/db';
import type { Resource } from '@/lib/types';
import DashboardClient from '@/components/dashboard-client';
import Loader from '@/components/loader';

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const unsubscribe = getResources(user.uid, (fetchedResources) => {
        setResources(fetchedResources);
        setDataLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  if (loading || dataLoading || !user) {
    return <Loader />;
  }

  return <DashboardClient initialResources={resources} userId={user.uid} />;
}
