'use client';

import Image from 'next/image';
import { format, isPast, isWithinInterval, add, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';
import {
  MoreVertical,
  Wrench,
  Cog,
  CircleDot,
  AlertTriangle,
  CheckCircle,
  Clock,
  Trash2,
  Edit,
  Construction,
  MessageSquare,
  MapPin,
  Replace,
} from 'lucide-react';
import * as React from 'react';

import type { Vehicle } from '@/lib/types';
import { defectSeverityLabels } from '@/lib/types';
import placeholderData from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

type VehicleCardProps = {
  vehicle: Vehicle;
  canEdit: boolean;
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicleId: string) => void;
  onEditRemark: (vehicle: Vehicle) => void;
};

const getStatus = (dateString: string) => {
  const date = parseISO(dateString);
  const now = new Date();
  if (isPast(date)) {
    return {
      Icon: AlertTriangle,
      color: 'text-destructive',
      label: 'Überfällig',
    };
  }
  if (isWithinInterval(date, { start: now, end: add(now, { days: 30 }) })) {
    return {
      Icon: Clock,
      color: 'text-amber-400',
      label: 'Bald fällig',
    };
  }
  return { Icon: CheckCircle, color: 'text-green-500', label: 'In Ordnung' };
};

export function VehicleCard({ vehicle, canEdit, onEdit, onDelete, onEditRemark }: VehicleCardProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = React.useState(false);

  const { placeholderImages } = placeholderData;
  const imageInfo = placeholderImages.find(
    (img) => img.id === vehicle.type.toLowerCase()
  );

  const maintenanceItems = [
    {
      label: 'TÜV',
      date: vehicle.tuv,
      Icon: Wrench,
    },
    {
      label: 'Service',
      date: vehicle.service,
      Icon: Cog,
    },
    {
      label: 'Reifen',
      date: vehicle.tires,
      Icon: CircleDot,
    },
  ];
  
  const stopPropagation = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
  }
  
  const activeDefects = vehicle.defects.filter(d => !d.isResolved);
  const erheblicheDefects = activeDefects.filter(d => d.severity === 'erheblich');
  const nichtErheblicheDefects = activeDefects.filter(d => d.severity === 'nicht-erheblich');


  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-all hover:shadow-lg hover:shadow-primary/20">
      <CardHeader className="flex flex-row items-start justify-between bg-card">
        <div className="flex-1">
          <CardTitle className="text-xl font-bold">{vehicle.name}</CardTitle>
          <CardDescription>{vehicle.type} - <span className="font-mono text-xs">{vehicle.licensePlate}</span></CardDescription>
           <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>{vehicle.location}</span>
          </div>
          {vehicle.isReplacement && (
             <Badge variant="outline" className="mt-2 gap-1.5 pl-1.5 text-blue-500 border-blue-500/50">
              <Replace className="h-3.5 w-3.5" />
              Ersatzfahrzeug
            </Badge>
          )}
        </div>
        {canEdit && (
          <div onClick={stopPropagation}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-8 w-8">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onEdit(vehicle)}>
                    <Edit className="mr-2 h-4 w-4" />
                    <span>Bearbeiten</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => setIsDeleteDialogOpen(true)}
                    className="text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Löschen</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
          </div>
        )}
      </CardHeader>
      <CardContent className="flex-grow p-0">
        <div className="relative aspect-video w-full overflow-hidden">
          {imageInfo && (
            <Image
              src={imageInfo.imageUrl}
              alt={imageInfo.description}
              fill
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
              data-ai-hint={imageInfo.imageHint}
            />
          )}
        </div>
        <div className="space-y-4 p-4">
          <div>
            <h4 className="mb-2 font-semibold">Wartungsstatus</h4>
            <div className="space-y-3">
              {maintenanceItems.map((item) => {
                const status = getStatus(item.date);
                return (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <item.Icon className="h-4 w-4 text-muted-foreground" />
                      <span>{item.label}</span>
                    </div>
                    <div className={cn("flex items-center gap-2 font-medium", status.color)}>
                      <status.Icon className="h-4 w-4" />
                      <span>{format(parseISO(item.date), "dd.MM.yyyy", { locale: de })}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {(vehicle.remarks || canEdit) && (
            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <h4 className="mb-2 flex items-center gap-2 font-semibold">
                  <MessageSquare className="h-4 w-4" />
                  Bemerkungen
                </h4>
                {canEdit && (
                   <div onClick={stopPropagation}>
                     <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEditRemark(vehicle)}>
                        <Edit className="h-4 w-4 text-muted-foreground" />
                     </Button>
                   </div>
                )}
              </div>
              {vehicle.remarks ? (
                <p className="text-sm text-muted-foreground italic">
                  "{vehicle.remarks}"
                </p>
              ) : (
                <p className="text-sm text-muted-foreground/70">Keine Bemerkungen vorhanden.</p>
              )}
            </div>
          )}
        </div>
        {activeDefects.length > 0 && (
          <div className="border-t p-4 space-y-4">
            {erheblicheDefects.length > 0 && (
                <div>
                    <h4 className="mb-2 flex items-center gap-2 font-semibold text-destructive">
                        <AlertTriangle className="h-5 w-5" />
                        {defectSeverityLabels.erheblich} Mängel
                    </h4>
                    <div className="flex flex-wrap gap-1">
                    {erheblicheDefects.map((defect) => (
                        <Badge key={defect.id} variant="destructive" className="font-normal">
                        {defect.description}
                        </Badge>
                    ))}
                    </div>
                </div>
            )}
            {nichtErheblicheDefects.length > 0 && (
                 <div>
                    <h4 className="mb-2 flex items-center gap-2 font-semibold text-amber-500">
                        <Construction className="h-5 w-5" />
                        {defectSeverityLabels['nicht-erheblich']} Mängel
                    </h4>
                    <div className="flex flex-wrap gap-1">
                    {nichtErheblicheDefects.map((defect) => (
                        <Badge key={defect.id} variant="secondary" className="font-normal">
                        {defect.description}
                        </Badge>
                    ))}
                    </div>
                </div>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="mt-auto flex justify-end p-4"></CardFooter>
      
      {canEdit && (
        <div onClick={stopPropagation}>
          <AlertDialog
            open={isDeleteDialogOpen}
            onOpenChange={setIsDeleteDialogOpen}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Sind Sie absolut sicher?</AlertDialogTitle>
                <AlertDialogDescription>
                  Diese Aktion kann nicht rückgängig gemacht werden. Dadurch wird das
                  Fahrzeug <span className="font-bold">{vehicle.name}</span> dauerhaft aus der Flotte entfernt.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Abbrechen</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  onClick={() => onDelete(vehicle.id)}
                >
                  Löschen
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}
    </Card>
  );
}
