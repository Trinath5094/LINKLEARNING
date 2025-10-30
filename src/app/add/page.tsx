'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AddResourceForm from '@/components/add-resource-form';
import Loader from '@/components/loader';

export default function AddResourcePage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <Loader />;
  }

  return <AddResourceForm userId={user.uid} />;
}
