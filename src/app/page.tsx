'use client';

import * as React from 'react';
import Link from 'next/link';
import { PlusCircle, Siren, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { Vehicle, UserProfile } from '@/lib/types';
import { useVehicles } from '@/context/vehicle-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { VehicleCard } from '@/components/vehicle-card';
import { VehicleForm } from '@/components/vehicle-form';
import { VehicleSummary } from '@/components/vehicle-summary';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isOperational } from '@/lib/utils';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { doc } from 'firebase/firestore';

export type StatusFilter =
  | 'all'
  | 'operational'
  | 'non-operational'
  | 'vehicle-defects'
  | 'superstructure-defects';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);
  const isAdmin = userProfile?.role === 'admin';

  const {
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    isLoading: areVehiclesLoading,
  } = useVehicles();
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(
    null
  );
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  
  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleAddVehicle = () => {
    setEditingVehicle(null);
    setIsFormOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsFormOpen(true);
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    deleteVehicle(vehicleId);
  };

  const handleSaveVehicle = (vehicleData: Vehicle) => {
    if (editingVehicle) {
      updateVehicle(vehicleData.id, vehicleData);
    } else {
      addVehicle(vehicleData);
    }
    setIsFormOpen(false);
    setEditingVehicle(null);
  };

  const filteredVehicles = (vehicles || [])
    .filter((vehicle) =>
      vehicle.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .filter((vehicle) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'operational') return isOperational(vehicle);
      if (statusFilter === 'non-operational') return !isOperational(vehicle);
      if (statusFilter === 'vehicle-defects') {
        return vehicle.defects.some(
          (d) => !d.isResolved && d.category === 'vehicle'
        );
      }
      if (statusFilter === 'superstructure-defects') {
        return vehicle.defects.some(
          (d) => !d.isResolved && d.category === 'superstructure'
        );
      }
      return true;
    });

  if (isUserLoading || areVehiclesLoading || isProfileLoading) {
    return (
      <div className="flex min-h-screen w-full flex-col">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
           <Siren className="h-7 w-7 text-primary" />
           <span className="text-xl font-bold text-white">Rettungsdienst Aurich</span>
        </header>
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-10 w-full" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <nav className="flex w-full flex-row items-center justify-between gap-6 text-lg font-medium md:gap-5 md:text-sm lg:gap-6">
          <a
            href="#"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Siren className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-white">
              Rettungsdienst Aurich
            </span>
          </a>
          {isAdmin && (
            <Button onClick={handleAddVehicle} size="sm">
              <PlusCircle className="mr-2 h-4 w-4" />
              Fahrzeug hinzufügen
            </Button>
          )}
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <VehicleSummary
          vehicles={vehicles || []}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Fahrzeug suchen..."
            className="w-full rounded-lg bg-background pl-9"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredVehicles.map((vehicle) => (
            <Link
              href={`/vehicles/${vehicle.id}`}
              key={vehicle.id}
              className="no-underline"
            >
              <VehicleCard
                vehicle={vehicle}
                isAdmin={isAdmin}
                onEdit={handleEditVehicle}
                onDelete={handleDeleteVehicle}
              />
            </Link>
          ))}
        </div>
      </main>

      {isAdmin && (
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {editingVehicle
                  ? 'Fahrzeug bearbeiten'
                  : 'Neues Fahrzeug hinzufügen'}
              </DialogTitle>
            </DialogHeader>
            <VehicleForm
              vehicle={editingVehicle}
              onSave={handleSaveVehicle}
              onCancel={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
