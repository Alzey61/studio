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

// --- Zentrale Admin-Liste ---
// Fügen Sie hier die E-Mail-Adressen der Administratoren hinzu.
const ADMIN_EMAILS = [
    "jali.zeytin@gmail.com",
    // Fügen Sie hier bis zu 4 weitere hinzu
];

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
      const userEmail = loggedInUser.email;

      if (!userEmail) {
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

      // Bestimme die Rolle basierend auf der zentralen Admin-Liste
      const targetRole = ADMIN_EMAILS.includes(userEmail) ? 'admin' : 'employee';

      if (!userDoc.exists()) {
        // Nutzer existiert nicht -> Neu erstellen mit der korrekten Rolle
        await setDoc(userDocRef, {
          uid: loggedInUser.uid,
          email: loggedInUser.email,
          displayName: loggedInUser.displayName,
          photoURL: loggedInUser.photoURL,
          role: targetRole, // Rolle direkt korrekt setzen
        });
      } else {
        // Nutzer existiert -> Rolle überprüfen und bei Abweichung aktualisieren
        const currentRole = userDoc.data()?.role;
        if (currentRole !== targetRole) {
           await setDoc(userDocRef, { role: targetRole }, { merge: true });
        }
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

  React.useEffect(() => {
    // Wenn der Nutzer geladen wurde und existiert, zum Dashboard weiterleiten.
    if (!isUserLoading && user) {
        router.push('/');
    }
  }, [user, isUserLoading, router]);
  
  // Zeigt einen Ladezustand an, während der Nutzerstatus geprüft wird.
  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Siren className="h-12 w-12 animate-pulse text-primary" />
      </div>
    );
  }

  // Nur wenn der Nutzer nicht angemeldet ist, die Login-Maske anzeigen.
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
