"use client";

import { MapPin } from "lucide-react";
import { type Vehicle, type Location, locations } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "./ui/button";

type LocationSummaryProps = {
  vehicles: Vehicle[];
  activeFilter: Location | 'all';
  onFilterChange: (filter: Location | 'all') => void;
};

export function LocationSummary({ vehicles, activeFilter, onFilterChange }: LocationSummaryProps) {
  const locationCounts = locations.reduce((acc, loc) => {
    acc[loc] = vehicles.filter(v => v.location === loc).length;
    return acc;
  }, {} as Record<Location, number>);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Standorte</h2>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9">
         <Card
            onClick={() => onFilterChange('all')}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md col-span-1",
              activeFilter === 'all'
                ? "ring-2 ring-primary"
                : "hover:ring-1 hover:ring-primary/50"
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alle Standorte</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{vehicles.length}</div>
            </CardContent>
          </Card>
        {locations.map((location) => (
          <Card
            key={location}
            onClick={() => onFilterChange(location)}
            className={cn(
              "cursor-pointer transition-all hover:shadow-md col-span-1",
              activeFilter === location
                ? "ring-2 ring-primary"
                : "hover:ring-1 hover:ring-primary/50"
            )}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{location}</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{locationCounts[location]}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
