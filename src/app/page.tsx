"use client";

import * as React from "react";
import Link from "next/link";
import { PlusCircle, Siren } from "lucide-react";

import type { Vehicle } from "@/lib/types";
import { initialVehicles } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { VehicleCard } from "@/components/vehicle-card";
import { VehicleForm } from "@/components/vehicle-form";
import { VehicleSummary } from "@/components/vehicle-summary";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function Home() {
  const [vehicles, setVehicles] = React.useState<Vehicle[]>(initialVehicles);
  const [editingVehicle, setEditingVehicle] = React.useState<Vehicle | null>(
    null
  );
  const [isFormOpen, setIsFormOpen] = React.useState(false);

  const handleAddVehicle = () => {
    setEditingVehicle(null);
    setIsFormOpen(true);
  };

  const handleEditVehicle = (vehicle: Vehicle) => {
    setEditingVehicle(vehicle);
    setIsFormOpen(true);
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles((prev) => prev.filter((v) => v.id !== vehicleId));
  };

  const handleSaveVehicle = (vehicleData: Vehicle) => {
    if (editingVehicle) {
      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicleData.id ? vehicleData : v))
      );
    } else {
      setVehicles((prev) => [...prev, vehicleData]);
    }
    setIsFormOpen(false);
    setEditingVehicle(null);
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <nav className="flex w-full flex-row items-center justify-between gap-6 text-lg font-medium md:gap-5 md:text-sm lg:gap-6">
          <a
            href="#"
            className="flex items-center gap-2 text-lg font-semibold md:text-base"
          >
            <Siren className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-white">FleetWise Medic</span>
          </a>
          <Button onClick={handleAddVehicle} size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Fahrzeug hinzufügen
          </Button>
        </nav>
      </header>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <VehicleSummary vehicles={vehicles} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {vehicles.map((vehicle) => (
            <Link href={`/vehicles/${vehicle.id}`} key={vehicle.id} className="no-underline">
                <VehicleCard
                    vehicle={vehicle}
                    onEdit={handleEditVehicle}
                    onDelete={handleDeleteVehicle}
                />
            </Link>
          ))}
        </div>
      </main>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingVehicle ? "Fahrzeug bearbeiten" : "Neues Fahrzeug hinzufügen"}
            </DialogTitle>
          </DialogHeader>
          <VehicleForm
            vehicle={editingVehicle}
            onSave={handleSaveVehicle}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
