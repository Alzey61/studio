"use client";

import { Truck, ShieldCheck, ShieldAlert } from "lucide-react";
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

  const operationalPercentage = totalVehicles > 0 ? (operationalVehicles / totalVehicles) * 100 : 0;
  const nonOperationalPercentage = totalVehicles > 0 ? (nonOperationalVehicles / totalVehicles) * 100 : 0;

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
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Flottenübersicht</h1>
      <div className="grid gap-4 md:grid-cols-3">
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
              {card.percentage !== undefined && (
                <p className="text-xs text-muted-foreground">
                  {card.percentage.toFixed(0)}% der Flotte
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
