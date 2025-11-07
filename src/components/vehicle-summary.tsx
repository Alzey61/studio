"use client";

import { isPast, parseISO } from "date-fns";
import { Ambulance, ShieldCheck, ShieldAlert, Truck } from "lucide-react";

import { type Vehicle } from "@/lib/types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type VehicleSummaryProps = {
  vehicles: Vehicle[];
};

const isOperational = (vehicle: Vehicle) => {
    return !isPast(parseISO(vehicle.tuv)) && !isPast(parseISO(vehicle.service)) && vehicle.defects.filter(d => !d.isResolved).length === 0;
}

export function VehicleSummary({ vehicles }: VehicleSummaryProps) {
  const totalVehicles = vehicles.length;
  const operationalVehicles = vehicles.filter(isOperational).length;
  const nonOperationalVehicles = totalVehicles - operationalVehicles;

  return (
    <div>
        <h1 className="text-3xl font-bold mb-6">Flottenübersicht</h1>
        <div className="grid gap-4 md:grid-cols-3">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
                Gesamtfahrzeuge
            </CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{totalVehicles}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
                Einsatzbereit
            </CardTitle>
            <ShieldCheck className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{operationalVehicles}</div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
                Nicht Einsatzbereit
            </CardTitle>
            <ShieldAlert className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
            <div className="text-2xl font-bold">{nonOperationalVehicles}</div>
            </CardContent>
        </Card>
        </div>
    </div>
  );
}
