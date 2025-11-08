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
import { useUser, useFirebaseApp, useFirestore } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

const ADMIN_EMAIL = "jali.zeytin@gmail.com";

export default function LoginPage() {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const handleSignIn = async (isAdminLogin: boolean) => {
    const auth = getAuth(firebaseApp);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const loggedInUser = result.user;

      // Admin Login Path
      if (isAdminLogin) {
        if (loggedInUser.email !== ADMIN_EMAIL) {
          // If email does not match, sign out and show error
          await auth.signOut();
          toast({
            variant: 'destructive',
            title: 'Zugriff verweigert',
            description: 'Diese E-Mail-Adresse ist nicht als Administrator autorisiert.',
          });
          return;
        }
        // If email matches, proceed to set role as admin
        const userDocRef = doc(firestore, 'users', loggedInUser.uid);
        await setDoc(userDocRef, {
          uid: loggedInUser.uid,
          email: loggedInUser.email,
          displayName: loggedInUser.displayName,
          photoURL: loggedInUser.photoURL,
          role: 'admin',
        }, { merge: true }); // Use merge to create or update
        
      } else {
        // Employee Login Path
        const userDocRef = doc(firestore, 'users', loggedInUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          // If user does not exist, create with employee role
          await setDoc(userDocRef, {
            uid: loggedInUser.uid,
            email: loggedInUser.email,
            displayName: loggedInUser.displayName,
            photoURL: loggedInUser.photoURL,
            role: 'employee',
          });
        }
        // If user already exists, we don't change their role on employee login.
        // This prevents an admin from accidentally demoting themselves.
      }

      router.push('/');

    } catch (error) {
      console.error('Error during Google sign-in:', error);
      toast({
        variant: 'destructive',
        title: 'Anmeldung fehlgeschlagen',
        description: 'Die Anmeldung mit Google konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.',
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
     router.push('/');
     return (
        <div className="flex min-h-screen items-center justify-center">
            <Siren className="h-12 w-12 animate-pulse text-primary" />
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
            Bitte wählen Sie Ihre Anmeldeoption.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Button
            onClick={() => handleSignIn(true)}
            className="w-full"
            variant="default"
          >
            <ShieldCheck className="mr-2 h-4 w-4" />
            Als Admin anmelden
          </Button>
          <Button
            onClick={() => handleSignIn(false)}
            className="w-full"
            variant="outline"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Als Mitarbeiter anmelden
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
