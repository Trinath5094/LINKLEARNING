'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  UserCredential,
} from 'firebase/auth';
import { useAuth, useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Loader from '@/components/loader';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isProcessingLogin, setIsProcessingLogin] = useState(true);
  const { toast } = useToast();
  const loginBg = PlaceHolderImages.find((p) => p.id === 'login-background');

  const saveUserToFirestore = async (credential: UserCredential) => {
    if (!firestore) return;
    const user = credential.user;
    const userRef = doc(firestore, 'users', user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) {
      // User is new, create a new document.
      await setDoc(userRef, {
        id: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
      });
    }
    // If user exists, we do nothing.
  };

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/');
      return;
    }

    // This effect handles the result of a redirect login
    async function handleRedirect() {
      if (!auth) {
        setIsProcessingLogin(false);
        return;
      }
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // User has successfully signed in via redirect.
          await saveUserToFirestore(result);
          router.push('/');
        } else {
          // No redirect result, so the user is just visiting the login page.
          setIsProcessingLogin(false);
        }
      } catch (error: any) {
        // Handle potential errors from the redirect result
        console.error('Error getting redirect result:', error);
        toast({
            variant: 'destructive',
            title: 'Sign-In Failed',
            description: 'Could not complete sign-in. Please try again.',
        });
        setIsProcessingLogin(false);
      }
    }

    handleRedirect();
    
    // We only want this to run once on mount, auth will be stable.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isUserLoading, user, router, auth]);


  const handleGoogleSignIn = async () => {
    if (!auth) return;
    const provider = new GoogleAuthProvider();
    // We start the redirect flow here. The result is handled by the useEffect.
    await signInWithRedirect(auth, provider);
  };

  if (isUserLoading || user || isProcessingLogin) {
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
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline">
            Welcome to LinkLearn
          </CardTitle>
          <CardDescription>
            Your personal micro-library for learning resources.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          <p className="text-center text-muted-foreground">
            Sign in to start organizing your digital knowledge.
          </p>
          <Button size="lg" className="w-full" onClick={handleGoogleSignIn}>
            <svg
              className="mr-2 h-5 w-5"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
              <path d="M1 1h22v22H1z" fill="none" />
            </svg>
            Sign In with Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
