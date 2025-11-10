'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Siren, LogIn, UserPlus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useUser, useFirebaseApp, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';


const formSchema = z.object({
  email: z.string().email({ message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' }),
  password: z.string().min(6, { message: 'Das Passwort muss mindestens 6 Zeichen lang sein.' }),
});

const passwordResetSchema = z.object({
    email: z.string().email({ message: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.' }),
});

type UserFormValues = z.infer<typeof formSchema>;
type PasswordResetFormValues = z.infer<typeof passwordResetSchema>;

const handleUserSetup = async (
  firestore: any,
  user: any,
  toast: any,
  router: any
) => {
  if (!user.email) {
    toast({
      variant: 'destructive',
      title: 'Anmeldung fehlgeschlagen',
      description: 'Für die Anmeldung wird eine E-Mail-Adresse benötigt.',
    });
    getAuth().signOut();
    return;
  }

  const userDocRef = doc(firestore, 'users', user.uid);
  const userDoc = await getDoc(userDocRef);

  if (!userDoc.exists()) {
    setDocumentNonBlocking(userDocRef, {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName || user.email,
      photoURL: user.photoURL,
    }, { merge: true });
  }

  router.push('/');
};

function AuthForm({
  isRegister = false,
  onForgotPassword,
}: {
  isRegister?: boolean;
  onForgotPassword: () => void;
}) {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);

  const form = useForm<UserFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data: UserFormValues) => {
    setIsLoading(true);
    const auth = getAuth(firebaseApp);
    try {
      if (isRegister) {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          data.email,
          data.password
        );
        await handleUserSetup(firestore, userCredential.user, toast, router);
      } else {
        await signInWithEmailAndPassword(auth, data.email, data.password);
        // Let the useEffect in the main component handle the redirect
      }
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: isRegister ? 'Registrierung fehlgeschlagen' : 'Anmeldung fehlgeschlagen',
        description:
          error.code === 'auth/email-already-in-use'
            ? 'Diese E-Mail-Adresse wird bereits verwendet.'
            : error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found'
            ? 'E-Mail oder Passwort ist falsch.'
            : error.message || 'Ein unbekannter Fehler ist aufgetreten.',
      });
      setIsLoading(false);
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="ihre@email.de" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Passwort</FormLabel>
              <FormControl>
                <Input type="password" placeholder="••••••••" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {!isRegister && (
            <div className="text-right">
                <Button
                    type="button"
                    variant="link"
                    className="p-0 h-auto text-xs"
                    onClick={onForgotPassword}
                >
                    Passwort vergessen?
                </Button>
            </div>
        )}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
             'Bitte warten...'
          ) : isRegister ? (
            <>
            <UserPlus className="mr-2" />
            Registrieren
            </>
          ) : (
            <>
            <LogIn className="mr-2" />
            Anmelden
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}

function PasswordResetDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const firebaseApp = useFirebaseApp();
    const { toast } = useToast();
    const [isLoading, setIsLoading] = React.useState(false);
    const form = useForm<PasswordResetFormValues>({
        resolver: zodResolver(passwordResetSchema),
        defaultValues: { email: '' },
    });

    const onSubmit = async (data: PasswordResetFormValues) => {
        setIsLoading(true);
        const auth = getAuth(firebaseApp);
        try {
            await sendPasswordResetEmail(auth, data.email);
            toast({
                title: 'E-Mail gesendet',
                description: 'Wir haben Ihnen einen Link zum Zurücksetzen Ihres Passworts gesendet. Bitte überprüfen Sie Ihren Posteingang.',
            });
            onOpenChange(false);
            form.reset();
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Fehler',
                description: error.message || 'Das Zurücksetzen des Passworts ist fehlgeschlagen.',
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Passwort zurücksetzen</AlertDialogTitle>
                    <AlertDialogDescription>
                        Geben Sie Ihre E-Mail-Adresse ein, um einen Link zum Zurücksetzen Ihres Passworts zu erhalten.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email</FormLabel>
                                    <FormControl>
                                        <Input type="email" placeholder="ihre@email.de" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <AlertDialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                                Abbrechen
                            </Button>
                            <Button type="submit" disabled={isLoading}>
                                {isLoading ? 'Senden...' : 'Link senden'}
                            </Button>
                        </AlertDialogFooter>
                    </form>
                </Form>
            </AlertDialogContent>
        </AlertDialog>
    );
}


export default function LoginPage() {
  const firebaseApp = useFirebaseApp();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isPasswordResetOpen, setIsPasswordResetOpen] = React.useState(false);


  const handleGoogleSignIn = async () => {
    const auth = getAuth(firebaseApp);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      await handleUserSetup(firestore, result.user, toast, router);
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
    if (!isUserLoading && user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || user) {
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
            Wählen Sie eine Anmeldemethode
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Anmelden</TabsTrigger>
              <TabsTrigger value="register">Registrieren</TabsTrigger>
            </TabsList>
            <TabsContent value="login" className="pt-4">
               <AuthForm onForgotPassword={() => setIsPasswordResetOpen(true)} />
            </TabsContent>
            <TabsContent value="register" className="pt-4">
               <AuthForm isRegister onForgotPassword={() => setIsPasswordResetOpen(true)} />
            </TabsContent>
          </Tabs>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Oder weiter mit
              </span>
            </div>
          </div>
          
          <Button
            onClick={handleGoogleSignIn}
            className="w-full"
            variant="outline"
          >
            <svg role="img" viewBox="0 0 24 24" className="mr-2 h-4 w-4"><path fill="currentColor" d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.05 1.05-2.36 1.62-4.38 1.62-3.82 0-6.93-3.1-6.93-6.93s3.1-6.93 6.93-6.93c1.74 0 3.23.67 4.3 1.6l2.33-2.33C18.13 2.06 15.61 1 12.48 1 7.03 1 3 5.03 3 10.48s4.03 9.48 9.48 9.48c2.73 0 4.93-.9 6.58-2.55 1.73-1.73 2.2-4.18 2.2-6.2v-.2h-8.5z"></path></svg>
            Google
          </Button>

        </CardContent>
      </Card>
      <PasswordResetDialog open={isPasswordResetOpen} onOpenChange={setIsPasswordResetOpen} />
    </div>
  );
}

    