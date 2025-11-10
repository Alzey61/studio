'use client';

import * as React from 'react';
import Link from 'next/link';
import { Siren, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

import type { Vehicle, UserProfile, Location } from '@/lib/types';
import { useVehicles } from '@/context/vehicle-context';
import { Input } from '@/components/ui/input';
import { VehicleCard } from '@/components/vehicle-card';
import { VehicleForm } from '@/components/vehicle-form';
import { RemarkForm } from '@/components/remark-form';
import { VehicleSummary } from '@/components/vehicle-summary';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { isOperational } from '@/lib/utils';
import { useUser } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Header } from '@/components/header';
import { LocationSummary } from '@/components/location-summary';

export type StatusFilter =
  | 'all'
  | 'operational'
  | 'non-operational'
  | 'vehicle-defects'
  | 'superstructure-defects';

export default function Home() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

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
  const [editingRemarkVehicle, setEditingRemarkVehicle] = React.useState<Vehicle | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [isRemarkFormOpen, setIsRemarkFormOpen] = React.useState(false);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('all');
  const [locationFilter, setLocationFilter] = React.useState<Location | 'all'>('all');
  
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

  const handleSaveVehicle = (vehicleData: Omit<Vehicle, 'id' | 'defects' | 'updatedAt'>, existingVehicle?: Vehicle) => {
    if (existingVehicle) {
      updateVehicle(existingVehicle.id, vehicleData);
    } else {
      addVehicle(vehicleData);
    }
    setIsFormOpen(false);
    setEditingVehicle(null);
  };

  const handleEditRemark = (vehicle: Vehicle) => {
    setEditingRemarkVehicle(vehicle);
    setIsRemarkFormOpen(true);
  };

  const handleSaveRemark = (vehicleId: string, remarks: string) => {
    updateVehicle(vehicleId, { remarks });
    setIsRemarkFormOpen(false);
    setEditingRemarkVehicle(null);
  };

  const filteredAndSortedVehicles = (vehicles || [])
    .filter((vehicle) =>
      vehicle.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
     .filter((vehicle) => {
      if (locationFilter === 'all') return true;
      return vehicle.location === locationFilter;
    })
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
    })
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  if (isUserLoading || areVehiclesLoading) {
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

  if (!user) {
      return null;
  }

  return (
    <div className="flex min-h-screen w-full flex-col">
      <Header onAddVehicle={handleAddVehicle} showAddVehicleButton={!!user} />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <VehicleSummary
          vehicles={vehicles || []}
          activeFilter={statusFilter}
          onFilterChange={setStatusFilter}
        />
        <LocationSummary
          vehicles={vehicles || []}
          activeFilter={locationFilter}
          onFilterChange={setLocationFilter}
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
          {filteredAndSortedVehicles.map((vehicle) => (
            <Link
              href={`/vehicles/${vehicle.id}`}
              key={vehicle.id}
              className="no-underline"
            >
              <VehicleCard
                vehicle={vehicle}
                canEdit={!!user}
                onEdit={handleEditVehicle}
                onDelete={handleDeleteVehicle}
                onEditRemark={handleEditRemark}
              />
            </Link>
          ))}
        </div>
      </main>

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
            onSave={(data) => handleSaveVehicle(data, editingVehicle ?? undefined)}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isRemarkFormOpen} onOpenChange={setIsRemarkFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Bemerkung bearbeiten</DialogTitle>
          </DialogHeader>
          <RemarkForm
            vehicle={editingRemarkVehicle}
            onSave={handleSaveRemark}
            onCancel={() => setIsRemarkFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
