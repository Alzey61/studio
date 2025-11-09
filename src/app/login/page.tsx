'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Siren, LogIn } from 'lucide-react';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useUser, useFirebaseApp, useFirestore, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const handleGoogleSignIn = async () => {
    const auth = getAuth(firebaseApp);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;

      if (!loggedInUser.email) {
         toast({
            variant: 'destructive',
            title: 'Anmeldung fehlgeschlagen',
            description: 'Für die Anmeldung wird eine E-Mail-Adresse benötigt.',
          });
          await auth.signOut();
          return;
      }

      const userDocRef = doc(firestore, 'users', loggedInUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // Create user profile if it doesn't exist
        setDocumentNonBlocking(userDocRef, {
          uid: loggedInUser.uid,
          email: loggedInUser.email,
          displayName: loggedInUser.displayName,
          photoURL: loggedInUser.photoURL,
        }, { merge: true });
      }
      
      router.push('/');

    } catch (error: any) {
      console.error('Error during Google sign-in:', error);
      toast({
        variant: 'destructive',
        title: 'Anmeldung fehlgeschlagen',
        description: error.message || 'Die Anmeldung mit Google konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.',
      });
    }
  };

  React.useEffect(() => {
    // If user is loaded and exists, redirect to dashboard.
    if (!isUserLoading && user) {
        router.push('/');
    }
  }, [user, isUserLoading, router]);
  
  // Show a loading state while checking user status.
  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Siren className="h-12 w-12 animate-pulse text-primary" />
      </div>
    );
  }

  // Only show the login form if the user is not logged in.
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <Siren className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Rettungsdienst Aurich</CardTitle>
          <CardDescription>
            Melden Sie sich mit Ihrem Google-Konto an.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
           <Button
            onClick={handleGoogleSignIn}
            className="w-full"
            variant="default"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Anmelden mit Google
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
