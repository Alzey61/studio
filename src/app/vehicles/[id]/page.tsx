'use client';

import * as React from 'react';
import Image from 'next/image';
import { notFound, useParams, useRouter } from 'next/navigation';
import { format, parseISO, isPast } from 'date-fns';
import { de } from 'date-fns/locale';
import { v4 as uuidv4 } from 'uuid';
import {
  Wrench,
  Cog,
  CircleDot,
  AlertTriangle,
  CheckCircle,
  Trash2,
  CalendarIcon,
  Pencil,
  Search,
} from 'lucide-react';
import { doc } from 'firebase/firestore';

import { useVehicles } from '@/context/vehicle-context';
import {
  type Vehicle,
  type Defect,
  type DefectCategory,
  defectCategoryLabels,
  type DefectSeverity,
  type UserProfile,
} from '@/lib/types';
import placeholderData from '@/lib/placeholder-images.json';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { DefectForm } from '@/components/defect-form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import { useUser, useDoc, useMemoFirebase, useFirestore } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

const getStatusDetails = (dateString: string) => {
  if (!dateString) {
    // Return a default state if date is not available
    return {
      label: 'N/A',
      className: 'text-muted-foreground',
      icon: <CalendarIcon className="h-4 w-4" />,
    };
  }
  const date = parseISO(dateString);
  if (isPast(date)) {
    return {
      label: 'Überfällig',
      className: 'text-destructive',
      icon: <AlertTriangle className="h-4 w-4" />,
    };
  }
  return {
    label: 'In Ordnung',
    className: 'text-green-500',
    icon: <CheckCircle className="h-4 w-4" />,
  };
};

const DefectList = ({
  title,
  defects,
  canManage,
  isAdmin,
  onToggle,
  onDelete,
}: {
  title: string;
  defects: Defect[];
  canManage: boolean;
  isAdmin: boolean;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) => {
  const reactId = React.useId();
  if (defects.length === 0) {
    return (
      <div>
        <h3 className="mb-4 text-lg font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">
          {title === 'Aktive Mängel'
            ? 'Keine aktiven Mängel vorhanden.'
            : 'Keine behobenen Mängel.'}
        </p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="mb-4 text-lg font-semibold">{title}</h3>
      <ul className="space-y-3">
        {defects.map((defect) => {
          const defectId = `${reactId}-${defect.id}`;
          return (
            <li
              key={defect.id}
              className={cn(
                'flex items-center justify-between rounded-md border p-3',
                defect.isResolved && 'bg-muted/50',
                defect.severity === 'erheblich' &&
                  !defect.isResolved &&
                  'border-destructive/50'
              )}
            >
              <div className="flex items-center gap-3">
                <Checkbox
                  id={defectId}
                  checked={defect.isResolved}
                  onCheckedChange={() => isAdmin && onToggle(defect.id)}
                  disabled={!isAdmin}
                />
                <label
                  htmlFor={defectId}
                  className={cn(
                    'text-sm font-medium',
                    defect.isResolved && 'text-muted-foreground line-through'
                  )}
                >
                  {defect.description}
                </label>
              </div>
              {canManage && !defect.isResolved ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(defect.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : defect.isResolved ? (
                <span className="text-xs text-muted-foreground">
                  Behoben am{' '}
                  {defect.resolvedAt
                    ? format(parseISO(defect.resolvedAt), 'dd.MM.yy', {
                        locale: de,
                      })
                    : ''}
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default function VehicleDetailPage() {
  const params = useParams();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const router = useRouter();

  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const userProfileRef = useMemoFirebase(
    () => (user ? doc(firestore, 'users', user.uid) : null),
    [user, firestore]
  );
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<UserProfile>(userProfileRef);
  const isAdmin = userProfile?.role === 'admin';
  const canManageDefects = !!user; // Any signed in user can manage defects

  const { getVehicleById, updateVehicle, isLoading } = useVehicles();
  const [vehicle, setVehicle] = React.useState<Vehicle | undefined | null>(undefined);

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  React.useEffect(() => {
      if(id && !isLoading) {
          const foundVehicle = getVehicleById(id);
          setVehicle(foundVehicle);
      }
  }, [id, getVehicleById, isLoading]);


  const [defectSearchTerm, setDefectSearchTerm] = React.useState('');

  if (isLoading || isUserLoading || isProfileLoading || vehicle === undefined) {
    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="grid gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-1/2" />
                            <Skeleton className="h-6 w-1/3" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="aspect-video w-full" />
                        </CardContent>
                    </Card>
                </div>
                 <div className="lg:col-span-1 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Status</CardTitle></CardHeader>
                        <CardContent><Skeleton className="h-20 w-full" /></CardContent>
                    </Card>
                 </div>
            </div>
        </div>
    );
  }

  if (vehicle === null) {
    return notFound();
  }
  
  if (!vehicle) {
    return null; // Should be covered by the loading state
  }

  const handleAddDefect = (
    description: string,
    category: DefectCategory,
    severity: DefectSeverity
  ) => {
    if (!canManageDefects) return;
    const newDefect: Defect = {
      id: uuidv4(),
      description,
      isResolved: false,
      createdAt: new Date().toISOString(),
      category,
      severity,
    };
    const updatedVehicle = {
      ...vehicle,
      defects: [newDefect, ...vehicle.defects],
    };
    updateVehicle(vehicle.id, updatedVehicle);
  };

  const handleToggleDefect = (defectId: string) => {
    if (!isAdmin) return;
    const updatedDefects = vehicle.defects.map((d) =>
      d.id === defectId
        ? {
            ...d,
            isResolved: !d.isResolved,
            resolvedAt: !d.isResolved ? new Date().toISOString() : undefined,
          }
        : d
    );
    updateVehicle(vehicle.id, { ...vehicle, defects: updatedDefects });
  };

  const handleDeleteDefect = (defectId: string) => {
    if (!canManageDefects) return;
    const updatedDefects = vehicle.defects.filter((d) => d.id !== defectId);
    updateVehicle(vehicle.id, { ...vehicle, defects: updatedDefects });
  };

  const handleDateChange = (
    field: 'tuv' | 'service' | 'tires',
    date: Date | undefined
  ) => {
    if (date && isAdmin) {
      updateVehicle(vehicle.id, { ...vehicle, [field]: date.toISOString() });
    }
  };

  const { placeholderImages } = placeholderData;
  const imageInfo = placeholderImages.find(
    (img) => img.id === vehicle.type.toLowerCase()
  );

  const maintenanceItems = [
    { key: 'tuv' as const, label: 'TÜV', date: vehicle.tuv, Icon: Wrench },
    {
      key: 'service' as const,
      label: 'Service',
      date: vehicle.service,
      Icon: Cog,
    },
    {
      key: 'tires' as const,
      label: 'Reifen',
      date: vehicle.tires,
      Icon: CircleDot,
    },
  ];

  const filteredDefects = vehicle.defects.filter((d) =>
    d.description.toLowerCase().includes(defectSearchTerm.toLowerCase())
  );

  const activeDefects = filteredDefects.filter((d) => !d.isResolved);
  const resolvedDefects = filteredDefects.filter((d) => d.isResolved);

  const vehicleDefects = {
    active: activeDefects.filter((d) => d.category === 'vehicle'),
    resolved: resolvedDefects.filter((d) => d.category === 'vehicle'),
  };

  const superstructureDefects = {
    active: activeDefects.filter((d) => d.category === 'superstructure'),
    resolved: resolvedDefects.filter((d) => d.category === 'superstructure'),
  };

  const totalActiveDefects = vehicle.defects.filter(
    (d) => !d.isResolved
  ).length;

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-bold">
                {vehicle.name}
              </CardTitle>
              <CardDescription className="text-lg">
                {vehicle.type} -{' '}
                <span className="font-mono text-base">
                  {vehicle.licensePlate}
                </span>
              </CardDescription>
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
                      <CardTitle>Mängel verwalten</CardTitle>
                       {canManageDefects && (
                        <CardDescription>
                          Fügen Sie hier neue Mängel hinzu oder verwalten Sie
                          bestehende.
                        </CardDescription>
                       )}
                    </CardHeader>
                    <CardContent className="space-y-6">
                      {canManageDefects && <DefectForm onAddDefect={handleAddDefect} />}

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="search"
                          placeholder="Mängel suchen..."
                          className="w-full rounded-lg bg-background pl-9"
                          value={defectSearchTerm}
                          onChange={(e) => setDefectSearchTerm(e.target.value)}
                        />
                      </div>

                      <Tabs defaultValue="vehicle" className="w-full">
                        <TabsList className="grid w-full grid-cols-2">
                          <TabsTrigger value="vehicle">
                            {defectCategoryLabels.vehicle}
                          </TabsTrigger>
                          <TabsTrigger value="superstructure">
                            {defectCategoryLabels.superstructure}
                          </TabsTrigger>
                        </TabsList>
                        <TabsContent value="vehicle" className="mt-4 space-y-6">
                          <DefectList
                            title="Aktive Mängel"
                            defects={vehicleDefects.active}
                            canManage={canManageDefects}
                            isAdmin={isAdmin}
                            onToggle={handleToggleDefect}
                            onDelete={handleDeleteDefect}
                          />
                          <DefectList
                            title="Behobene Mängel"
                            defects={vehicleDefects.resolved}
                            canManage={canManageDefects}
                            isAdmin={isAdmin}
                            onToggle={handleToggleDefect}
                            onDelete={handleDeleteDefect}
                          />
                        </TabsContent>
                        <TabsContent
                          value="superstructure"
                          className="mt-4 space-y-6"
                        >
                          <DefectList
                            title="Aktive Mängel"
                            defects={superstructureDefects.active}
                            canManage={canManageDefects}
                            isAdmin={isAdmin}
                            onToggle={handleToggleDefect}
                            onDelete={handleDeleteDefect}
                          />
                          <DefectList
                            title="Behobene Mängel"
                            defects={superstructureDefects.resolved}
                            canManage={canManageDefects}
                            isAdmin={isAdmin}
                            onToggle={handleToggleDefect}
                            onDelete={handleDeleteDefect}
                          />
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="maintenance" className="mt-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Wartungsübersicht</CardTitle>
                      {isAdmin && (
                        <CardDescription>
                          Bearbeiten Sie die Fälligkeitsdaten für die Wartung.
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {maintenanceItems.map((item) => {
                        const { label, className, icon } = getStatusDetails(
                          item.date
                        );
                        return (
                          <div
                            key={item.key}
                            className="flex items-center justify-between rounded-md border p-3"
                          >
                            <div className="flex items-center gap-3">
                              <item.Icon className="h-6 w-6 text-muted-foreground" />
                              <span className="font-semibold">{item.label}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="text-right">
                                <div
                                  className={cn(
                                    'flex items-center gap-2 font-bold',
                                    className
                                  )}
                                >
                                  {icon}
                                  <span>{label}</span>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  Fällig am{' '}
                                  {item.date ? format(
                                    parseISO(item.date),
                                    'dd. MMMM yyyy',
                                    { locale: de }
                                  ) : 'N/A'}
                                </p>
                              </div>
                              {isAdmin && (
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8"
                                    >
                                      <Pencil className="h-4 w-4" />
                                    </Button>
                                  </PopoverTrigger>
                                  <PopoverContent className="w-auto p-0">
                                    <Calendar
                                      mode="single"
                                      selected={item.date ? parseISO(item.date) : undefined}
                                      onSelect={(date) =>
                                        handleDateChange(item.key, date)
                                      }
                                      initialFocus
                                      locale={de}
                                    />
                                  </PopoverContent>
                                </Popover>
                              )}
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
              {totalActiveDefects > 0 ? (
                <div className="flex items-center gap-3 rounded-lg border border-amber-500/50 bg-amber-500/10 p-4">
                  <AlertTriangle className="h-8 w-8 text-amber-500" />
                  <div>
                    <p className="font-bold text-amber-500">Achtung</p>
                    <p className="text-sm text-muted-foreground">
                      {totalActiveDefects} aktive Mängel
                    </p>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 rounded-lg border border-green-500/50 bg-green-500/10 p-4">
                  <CheckCircle className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-bold text-green-500">Einsatzbereit</p>
                    <p className="text-sm text-muted-foreground">
                      Keine Mängel vorhanden
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
