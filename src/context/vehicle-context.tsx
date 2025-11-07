'use client';

import * as React from 'react';
import {
  collection,
  doc,
} from 'firebase/firestore';
import type { Vehicle } from '@/lib/types';
import {
  useCollection,
  useFirestore,
  updateDocumentNonBlocking,
  deleteDocumentNonBlocking,
  setDocumentNonBlocking,
  useMemoFirebase,
  useUser,
} from '@/firebase';

type VehicleContextType = {
  vehicles: Vehicle[] | null;
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (id: string, updatedVehicle: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;
  getVehicleById: (id: string) => Vehicle | undefined;
  isLoading: boolean;
};

const VehicleContext = React.createContext<VehicleContextType | undefined>(
  undefined
);

export const VehicleProvider = ({ children }: { children: React.ReactNode }) => {
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const vehiclesCollection = useMemoFirebase(
    () => (firestore && user ? collection(firestore, 'vehicles') : null),
    [firestore, user]
  );
  
  const { data: vehicles, isLoading: isCollectionLoading } = useCollection<Vehicle>(vehiclesCollection);
  const isLoading = isUserLoading || isCollectionLoading;

  const addVehicle = React.useCallback(
    (vehicle: Vehicle) => {
      if (!firestore) return;
      // We explicitly set the document ID to match the vehicle's ID property
      const vehicleDocRef = doc(firestore, 'vehicles', vehicle.id);
      setDocumentNonBlocking(vehicleDocRef, vehicle, { merge: true });
    },
    [firestore]
  );

  const updateVehicle = React.useCallback(
    (id: string, updatedVehicle: Partial<Vehicle>) => {
      if (!firestore) return;
      const vehicleDocRef = doc(firestore, 'vehicles', id);
      updateDocumentNonBlocking(vehicleDocRef, updatedVehicle);
    },
    [firestore]
  );

  const deleteVehicle = React.useCallback(
    (id: string) => {
      if (!firestore) return;
      const vehicleDocRef = doc(firestore, 'vehicles', id);
      deleteDocumentNonBlocking(vehicleDocRef);
    },
    [firestore]
  );

  const getVehicleById = React.useCallback(
    (id: string) => {
      return vehicles?.find((v) => v.id === id);
    },
    [vehicles]
  );

  const value = {
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    getVehicleById,
    isLoading,
  };

  return (
    <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>
  );
};

export const useVehicles = () => {
  const context = React.useContext(VehicleContext);
  if (context === undefined) {
    throw new Error('useVehicles must be used within a VehicleProvider');
  }
  return context;
};
