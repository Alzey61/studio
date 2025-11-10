'use client';

import * as React from 'react';
import {
  collection,
  doc,
} from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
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
  addVehicle: (vehicle: Omit<Vehicle, 'id' | 'defects' | 'updatedAt'>) => void;
  updateVehicle: (id: string, updatedVehicle: Partial<Omit<Vehicle, 'id'>>) => void;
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
    (vehicleData: Omit<Vehicle, 'id' | 'defects' | 'updatedAt'>) => {
      if (!firestore) return;
      const newId = uuidv4();
      const vehicleDocRef = doc(firestore, 'vehicles', newId);
      const newVehicle: Vehicle = {
        ...vehicleData,
        id: newId,
        defects: [],
        updatedAt: new Date().toISOString(),
      };
      setDocumentNonBlocking(vehicleDocRef, newVehicle, { merge: false });
    },
    [firestore]
  );

  const updateVehicle = React.useCallback(
    (id: string, updatedData: Partial<Omit<Vehicle, 'id'>>) => {
      if (!firestore) return;
      const vehicleDocRef = doc(firestore, 'vehicles', id);
      const dataWithTimestamp = {
        ...updatedData,
        updatedAt: new Date().toISOString(),
      };
      // Use updateDocumentNonBlocking which performs a merge/update, not an overwrite.
      updateDocumentNonBlocking(vehicleDocRef, dataWithTimestamp);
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
