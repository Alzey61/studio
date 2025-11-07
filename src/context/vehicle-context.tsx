
"use client";

import * as React from "react";
import type { Vehicle } from "@/lib/types";
import { initialVehicles } from "@/lib/data";

type VehicleContextType = {
  vehicles: Vehicle[];
  addVehicle: (vehicle: Vehicle) => void;
  updateVehicle: (id: string, updatedVehicle: Vehicle) => void;
  deleteVehicle: (id: string) => void;
  getVehicleById: (id: string) => Vehicle | undefined;
};

const VehicleContext = React.createContext<VehicleContextType | undefined>(
  undefined
);

export const VehicleProvider = ({ children }: { children: React.ReactNode }) => {
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(initialVehicles);

  const addVehicle = (vehicle: Vehicle) => {
    setVehicles((prev) => [...prev, vehicle]);
  };

  const updateVehicle = (id: string, updatedVehicle: Vehicle) => {
    setVehicles((prev) =>
      prev.map((v) => (v.id === id ? updatedVehicle : v))
    );
  };

  const deleteVehicle = (id: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== id));
  };
  
  const getVehicleById = (id: string) => {
    return vehicles.find(v => v.id === id);
  }

  const value = {
    vehicles,
    addVehicle,
    updateVehicle,
    deleteVehicle,
    getVehicleById,
  };

  return (
    <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>
  );
};

export const useVehicles = () => {
  const context = React.useContext(VehicleContext);
  if (context === undefined) {
    throw new Error("useVehicles must be used within a VehicleProvider");
  }
  return context;
};
