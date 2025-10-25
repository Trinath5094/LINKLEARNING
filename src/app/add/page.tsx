'use client';

import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AddResourceForm from '@/components/add-resource-form';
import Loader from '@/components/loader';

export default function AddResourcePage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  if(loading || !user) {
    return <Loader />
  }

  return <AddResourceForm userId={user.uid} />;
}
