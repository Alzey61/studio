"use client";

import { Truck, ShieldCheck, ShieldAlert, Car, Construction, Replace, Box } from "lucide-react";
import { type Vehicle } from "@/lib/types";
import { type StatusFilter } from "@/app/page";
import { isOperational } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type VehicleSummaryProps = {
  vehicles: Vehicle[];
  activeFilter: StatusFilter;
  onFilterChange: (filter: StatusFilter) => void;
};

export function VehicleSummary({ vehicles, activeFilter, onFilterChange }: VehicleSummaryProps) {
  const totalVehicles = vehicles.length;
  const operationalVehicles = vehicles.filter(isOperational).length;
  const nonOperationalVehicles = totalVehicles - operationalVehicles;
  const replacementVehicles = vehicles.filter(v => v.type === 'Ersatzfahrzeug').length;
  const otherVehicles = vehicles.filter(v => v.type === 'Sonstiges').length;

  const operationalPercentage = totalVehicles > 0 ? (operationalVehicles / totalVehicles) * 100 : 0;
  const nonOperationalPercentage = totalVehicles > 0 ? (nonOperationalVehicles / totalVehicles) * 100 : 0;
  
  const vehicleDefectsCount = vehicles.flatMap(v => v.defects).filter(d => !d.isResolved && d.category === 'vehicle').length;
  const superstructureDefectsCount = vehicles.flatMap(v => v.defects).filter(d => !d.isResolved && d.category === 'superstructure').length;


  const summaryCards = [
    {
      title: "Gesamtfahrzeuge",
      value: totalVehicles,
      Icon: Truck,
      filter: "all" as StatusFilter,
      iconColor: "text-muted-foreground",
    },
    {
      title: "Einsatzbereit",
      value: operationalVehicles,
      Icon: ShieldCheck,
      filter: "operational" as StatusFilter,
      percentage: operationalPercentage,
      iconColor: "text-green-500",
    },
    {
      title: "Nicht Einsatzbereit",
      value: nonOperationalVehicles,
      Icon: ShieldAlert,
      filter: "non-operational" as StatusFilter,
      percentage: nonOperationalPercentage,
      iconColor: "text-destructive",
    },
    {
      title: "Mängel Fahrzeug",
      value: vehicleDefectsCount,
      Icon: Car,
      filter: "vehicle-defects" as StatusFilter,
      iconColor: "text-amber-500",
    },
    {
      title: "Mängel Aufbau",
      value: superstructureDefectsCount,
      Icon: Construction,
      filter: "superstructure-defects" as StatusFilter,
      iconColor: "text-amber-500",
    },
    {
      title: "Ersatzfahrzeuge",
      value: replacementVehicles,
      Icon: Replace,
      filter: "replacement" as StatusFilter,
      iconColor: "text-blue-500",
    },
     {
      title: "Sonstige",
      value: otherVehicles,
      Icon: Box,
      filter: "other" as StatusFilter,
      iconColor: "text-purple-500",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Flottenübersicht</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7">
        {summaryCards.map((card) => (
          <Card
            key={card.title}
            onClick={() => onFilterChange(card.filter)}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md",
              activeFilter === card.filter
                ? "ring-2 ring-primary"
                : "hover:ring-1 hover:ring-primary/50"
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
              <card.Icon className={cn("h-4 w-4", card.iconColor)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              {card.percentage !== undefined ? (
                <p className="text-xs text-muted-foreground">
                  {card.percentage.toFixed(0)}% der Flotte
                </p>
              ) : (card.filter.includes('defects') || card.filter === 'replacement' || card.filter === 'other') ? (
                 <p className="text-xs text-muted-foreground">
                   {card.filter.includes('defects') ? 'Aktive Mängel' : 'Fahrzeuge'}
                </p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
