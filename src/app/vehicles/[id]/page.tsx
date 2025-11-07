
"use client";

import * as React from "react";
import Image from "next/image";
import { notFound, useParams } from "next/navigation";
import { format, parseISO, isPast } from "date-fns";
import { de } from 'date-fns/locale';
import { v4 as uuidv4 } from "uuid";
import { Wrench, Cog, CircleDot, AlertTriangle, CheckCircle, Trash2, CalendarIcon, Pencil } from "lucide-react";

import { useVehicles } from "@/context/vehicle-context";
import { type Vehicle, type Defect } from "@/lib/types";
import placeholderData from "@/lib/placeholder-images.json";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DefectForm } from "@/components/defect-form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";


const getStatusDetails = (dateString: string) => {
  const date = parseISO(dateString);
  if (isPast(date)) {
    return {
      label: "Überfällig",
      className: "text-destructive",
      icon: <AlertTriangle className="h-4 w-4" />,
    };
  }
  return {
    label: "In Ordnung",
    className: "text-green-500",
    icon: <CheckCircle className="h-4 w-4" />,
  };
};

export default function VehicleDetailPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  
  const { vehicles, updateVehicle } = useVehicles();
  const vehicle = vehicles.find((v) => v.id === id);
  
  const reactId = React.useId();

  if (!vehicle) {
    // Let the not-found boundary handle it
    return notFound();
  }
  
  const handleAddDefect = (description: string) => {
    const newDefect: Defect = {
        id: uuidv4(),
        description,
        isResolved: false,
        createdAt: new Date().toISOString()
    };
    const updatedVehicle = { ...vehicle, defects: [newDefect, ...vehicle.defects]};
    updateVehicle(vehicle.id, updatedVehicle);
  }

  const handleToggleDefect = (defectId: string) => {
    const updatedDefects = vehicle.defects.map(d => 
        d.id === defectId 
        ? {...d, isResolved: !d.isResolved, resolvedAt: !d.isResolved ? new Date().toISOString() : undefined} 
        : d
    );
    updateVehicle(vehicle.id, {...vehicle, defects: updatedDefects});
  }

  const handleDeleteDefect = (defectId: string) => {
    const updatedDefects = vehicle.defects.filter(d => d.id !== defectId);
    updateVehicle(vehicle.id, {...vehicle, defects: updatedDefects});
  }

  const handleDateChange = (field: 'tuv' | 'service' | 'tires', date: Date | undefined) => {
    if (date) {
      updateVehicle(vehicle.id, { ...vehicle, [field]: date.toISOString() });
    }
  };


  const { placeholderImages } = placeholderData;
  const imageInfo = placeholderImages.find(
    (img) => img.id === vehicle.type.toLowerCase()
  );

  const maintenanceItems = [
    { key: 'tuv' as const, label: "TÜV", date: vehicle.tuv, Icon: Wrench },
    { key: 'service' as const, label: "Service", date: vehicle.service, Icon: Cog },
    { key: 'tires' as const, label: "Reifen", date: vehicle.tires, Icon: CircleDot },
  ];
  
  const activeDefects = vehicle.defects.filter(d => !d.isResolved);
  const resolvedDefects = vehicle.defects.filter(d => d.isResolved);

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl font-bold">{vehicle.name}</CardTitle>
                    <CardDescription className="text-lg">{vehicle.type}</CardDescription>
                </CardHeader>
                <CardContent>
                    {imageInfo && (
                        <div className="relative mb-6 aspect-video w-full overflow-hidden rounded-lg">
                        <Image
                            src={imageInfo.imageUrl}
                            alt={imageInfo.description}
                            fill
                            className="object-cover"
                            data-ai-hint={imageInfo.imageHint}
                        />
                        </div>
                    )}
                    
                    <Tabs defaultValue="defects">
                        <TabsList className="grid w-full grid-cols-2">
                            <TabsTrigger value="defects">Mängel</TabsTrigger>
                            <TabsTrigger value="maintenance">Wartung</TabsTrigger>
                        </TabsList>
                        <TabsContent value="defects" className="mt-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Mängel am Fahrzeug</CardTitle>
                                    <CardDescription>Fügen Sie hier neue Mängel hinzu oder verwalten Sie bestehende.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    <DefectForm onAddDefect={handleAddDefect} />
                                    
                                    <div>
                                        <h3 className="mb-4 text-lg font-semibold">Aktive Mängel</h3>
                                        {activeDefects.length > 0 ? (
                                            <ul className="space-y-3">
                                                {activeDefects.map(defect => {
                                                    const defectId = `${reactId}-${defect.id}`;
                                                    return (
                                                    <li key={defect.id} className="flex items-center justify-between rounded-md border p-3">
                                                        <div className="flex items-center gap-3">
                                                            <Checkbox id={defectId} checked={defect.isResolved} onCheckedChange={() => handleToggleDefect(defect.id)} />
                                                            <label htmlFor={defectId} className="text-sm font-medium">{defect.description}</label>
                                                        </div>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => handleDeleteDefect(defect.id)}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </li>
                                                    )
                                                })}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">Keine aktiven Mängel vorhanden.</p>
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="mb-4 text-lg font-semibold">Behobene Mängel</h3>
                                        {resolvedDefects.length > 0 ? (
                                            <ul className="space-y-3">
                                                 {resolvedDefects.map(defect => {
                                                    const defectId = `${reactId}-${defect.id}`;
                                                    return (
                                                    <li key={defect.id} className="flex items-center justify-between rounded-md border p-3 bg-muted/50">
                                                        <div className="flex items-center gap-3">
                                                            <Checkbox id={defectId} checked={defect.isResolved} onCheckedChange={() => handleToggleDefect(defect.id)} />
                                                            <label htmlFor={defectId} className="text-sm font-medium text-muted-foreground line-through">{defect.description}</label>
                                                        </div>
                                                         <span className="text-xs text-muted-foreground">Behoben am {defect.resolvedAt ? format(parseISO(defect.resolvedAt), 'dd.MM.yy', { locale: de }) : ''}</span>
                                                    </li>
                                                    )
                                                })}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-muted-foreground">Keine behobenen Mängel.</p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </TabsContent>
                        <TabsContent value="maintenance" className="mt-4">
                             <Card>
                                <CardHeader>
                                    <CardTitle>Wartungsübersicht</CardTitle>
                                    <CardDescription>Bearbeiten Sie die Fälligkeitsdaten für die Wartung.</CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-2">
                                {maintenanceItems.map((item) => {
                                    const { label, className, icon } = getStatusDetails(item.date);
                                    return (
                                        <div key={item.key} className="flex items-center justify-between rounded-md border p-3">
                                            <div className="flex items-center gap-3">
                                                <item.Icon className="h-6 w-6 text-muted-foreground" />
                                                <span className="font-semibold">{item.label}</span>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <div className="text-right">
                                                    <div className={cn("flex items-center gap-2 font-bold", className)}>
                                                        {icon}
                                                        <span>{label}</span>
                                                    </div>
                                                    <p className="text-sm text-muted-foreground">
                                                    Fällig am {format(parseISO(item.date), "dd. MMMM yyyy", { locale: de })}
                                                    </p>
                                                </div>
                                                <Popover>
                                                    <PopoverTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-8 w-8">
                                                            <Pencil className="h-4 w-4" />
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-auto p-0">
                                                        <Calendar
                                                            mode="single"
                                                            selected={parseISO(item.date)}
                                                            onSelect={(date) => handleDateChange(item.key, date)}
                                                            initialFocus
                                                            locale={de}
                                                        />
                                                    </PopoverContent>
                                                </Popover>
                                            </div>
                                        </div>
                                    );
                                })}
                                </CardContent>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Status</CardTitle>
                </CardHeader>
                <CardContent>
                    {activeDefects.length > 0 ? (
                        <div className="flex items-center gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4">
                             <AlertTriangle className="h-8 w-8 text-amber-500" />
                             <div>
                                <p className="font-bold text-amber-500">Achtung</p>
                                <p className="text-sm text-muted-foreground">{activeDefects.length} aktive Mängel</p>
                             </div>
                        </div>
                    ) : (
                         <div className="flex items-center gap-3 rounded-lg border border-green-500/50 bg-green-500/10 p-4">
                             <CheckCircle className="h-8 w-8 text-green-500" />
                             <div>
                                <p className="font-bold text-green-500">Einsatzbereit</p>
                                <p className="text-sm text-muted-foreground">Keine Mängel vorhanden</p>
                             </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );

    