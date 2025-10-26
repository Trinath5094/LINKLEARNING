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
      console.error('Error during anonymous sign-in:', error);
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
          className="object-cover -z-10 opacity-20"
          data-ai-hint={loginBg.imageHint}
        />
      )}
      <Card className="w-full max-w-md bg-background/90 backdrop-blur-sm">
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
            className="w-full"
            onClick={handleAnonymousSignIn}
          >
             <LogIn />
            Sign In Anonymously
          </Button>
          <p className="text-xs text-center text-muted-foreground pt-4">
            Note: Google Sign-In is not enabled. Please go to your Firebase Console, select Authentication, go to the "Sign-in method" tab, and enable the Google provider.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
