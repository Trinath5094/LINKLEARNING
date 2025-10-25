'use client';

import { useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { signInAnonymously } from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Loader from '@/components/loader';
import { LogIn } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const loginBg = PlaceHolderImages.find(p => p.id === 'login-background');

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const handleAnonymousSignIn = async () => {
    try {
      await signInAnonymously(auth);
      router.push('/');
    } catch (error) {
      console.error('Error during sign-in:', error);
    }
  };
  
  if (isUserLoading || user) {
    return <Loader />;
  }


  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center p-4">
      {loginBg && (
        <Image
          src={loginBg.imageUrl}
          alt={loginBg.description}
          fill
          quality={100}
          className="object-cover -z-10 opacity-30"
          data-ai-hint={loginBg.imageHint}
        />
      )}
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">Welcome to LinkLearn</CardTitle>
          <CardDescription>Your personal micro-library for learning resources.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-center text-muted-foreground">
            Sign in to start organizing your digital knowledge.
          </p>
          <Button
            size="lg"
            className="w-full bg-accent text-accent-foreground hover:bg-accent/90"
            onClick={handleAnonymousSignIn}
          >
             <LogIn className="mr-2 h-4 w-4" />
            Sign In Anonymously
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
