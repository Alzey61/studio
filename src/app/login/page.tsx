'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Siren, LogIn, ShieldCheck } from 'lucide-react';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useUser, useFirebaseApp, useFirestore, errorEmitter, FirestorePermissionError, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

// TEMPORARY: Define the admin email address here.
const ADMIN_EMAIL = "jali.zeytin@gmail.com";

export default function LoginPage() {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const handleMakeAdmin = async () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Nicht angemeldet',
        description: 'Bitte melden Sie sich zuerst an, um Admin zu werden.',
      });
      return;
    }
    const userDocRef = doc(firestore, 'users', user.uid);
    try {
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        updateDocumentNonBlocking(userDocRef, { role: 'admin' });
      } else {
        // This case should ideally not happen if login flow is correct, but as a fallback:
        setDocumentNonBlocking(userDocRef, {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
          role: 'admin',
        }, { merge: true });
      }
      toast({
        title: 'Erfolg!',
        description: 'Sie sind jetzt Administrator. Die Seite wird neu geladen.',
      });
      setTimeout(() => window.location.reload(), 1500);
    } catch (error: any) {
        const permissionError = new FirestorePermissionError({
          path: userDocRef.path,
          operation: 'update',
          requestResourceData: { role: 'admin' },
        });
        errorEmitter.emit('permission-error', permissionError);

        toast({
            variant: 'destructive',
            title: 'Fehler',
            description: 'Die Rolle konnte nicht aktualisiert werden.',
        });
    }
  };

  const handleGoogleSignIn = async () => {
    const auth = getAuth(firebaseApp);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;

      // After sign-in, check if user profile exists in Firestore
      const userDocRef = doc(firestore, 'users', loggedInUser.uid);
      const userDoc = await getDoc(userDocRef);

      if (!userDoc.exists()) {
        // If profile doesn't exist, create it with a default role
        await setDoc(userDocRef, {
          uid: loggedInUser.uid,
          email: loggedInUser.email,
          displayName: loggedInUser.displayName,
          photoURL: loggedInUser.photoURL,
          role: 'employee', // Default role for new users
        });
      }
      // Do not redirect. Stay on this page.
    } catch (error) {
      console.error('Error during Google sign-in:', error);
      toast({
        variant: 'destructive',
        title: 'Anmeldung fehlgeschlagen',
        description:
          'Die Anmeldung mit Google konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.',
      });
    }
  };

  if (isUserLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Siren className="h-12 w-12 animate-pulse text-primary" />
      </div>
    );
  }
  
  if (user) {
    return (
       <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <Card className="w-full max-w-sm">
              <CardHeader className="text-center">
                  <div className="mx-auto mb-4 flex justify-center">
                      <Siren className="h-12 w-12 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">Angemeldet</CardTitle>
                  <CardDescription>
                      Sie sind als {user.email} angemeldet.
                  </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                   {user.email === ADMIN_EMAIL && (
                      <Button onClick={handleMakeAdmin}>
                          <ShieldCheck className="mr-2 h-4 w-4" />
                          Zum Admin machen
                      </Button>
                  )}
                  <Button onClick={() => router.push('/')} variant="outline">
                      Weiter zum Dashboard
                  </Button>
              </CardContent>
          </Card>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex justify-center">
            <Siren className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl">Rettungsdienst Aurich</CardTitle>
          <CardDescription>
            Bitte melden Sie sich an, um fortzufahren.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            onClick={handleGoogleSignIn}
            className="w-full"
            variant="default"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Mit Google anmelden
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
