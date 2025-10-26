'use client';

import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import AiAssistantClient from '@/components/ai-assistant-client';
import Loader from '@/components/loader';

export default function AiAssistantPage() {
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

  return <AiAssistantClient userId={user.uid} />;
}
