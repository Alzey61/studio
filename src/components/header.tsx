'use client';

import * as React from 'react';
import Link from 'next/link';
import { PlusCircle, Siren } from 'lucide-react';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { UserProfile } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { UserNav } from '@/components/user-nav';

type HeaderProps = {
  onAddVehicle?: () => void;
  showAddVehicleButton?: boolean;
};

export function Header({ onAddVehicle, showAddVehicleButton = false }: HeaderProps) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } =
    useDoc<UserProfile>(userProfileRef);
  const isAdmin = userProfile?.role === 'admin';

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <nav className="flex w-full flex-row items-center justify-between gap-6 text-lg font-medium md:gap-5 md:text-sm lg:gap-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold md:text-base"
        >
          <Siren className="h-7 w-7 text-primary" />
          <span className="text-xl font-bold text-white">
            Rettungsdienst Aurich
          </span>
        </Link>

        <div className="flex items-center gap-4">
          {showAddVehicleButton && isAdmin && onAddVehicle && (
            <Button onClick={onAddVehicle} size="sm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Fahrzeug hinzufügen
            </Button>
          )}
          <UserNav />
        </div>
      </nav>
    </header>
  );
}
