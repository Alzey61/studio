
"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format, parseISO } from "date-fns";
import React from 'react';

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Vehicle } from "@/lib/types";
import { vehicleTypes, locations } from "@/lib/types";
import { Textarea } from "./ui/textarea";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name muss mindestens 2 Zeichen lang sein." }),
  type: z.enum(vehicleTypes, { required_error: "Bitte wählen Sie einen Fahrzeugtyp aus." }),
  location: z.enum(locations, { required_error: "Bitte wählen Sie einen Standort aus." }),
  licensePlate: z.string().min(2, { message: "Kennzeichen muss mindestens 2 Zeichen lang sein." }),
  tuv: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Gültiges Datum erforderlich" }),
  service: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Gültiges Datum erforderlich" }),
  tires: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Gültiges Datum erforderlich" }),
  remarks: z.string().optional(),
});

type VehicleFormData = Omit<Vehicle, 'id' | 'defects' | 'updatedAt'>;

type VehicleFormProps = {
  vehicle: Vehicle | null;
  onSave: (data: VehicleFormData) => void;
  onCancel: () => void;
};

// Helper to format a date object or ISO string into 'yyyy-MM-dd'
const formatDateForInput = (date: Date | string | undefined): string => {
  if (!date) return format(new Date(), 'yyyy-MM-dd');
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, 'yyyy-MM-dd');
};

export function VehicleForm({ vehicle, onSave, onCancel }: VehicleFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: vehicle?.name || "",
      type: vehicle?.type,
      location: vehicle?.location,
      licensePlate: vehicle?.licensePlate || "",
      tuv: formatDateForInput(vehicle?.tuv),
      service: formatDateForInput(vehicle?.service),
      tires: formatDateForInput(vehicle?.tires),
      remarks: vehicle?.remarks || "",
    },
  });

  React.useEffect(() => {
    form.reset({
      name: vehicle?.name || "",
      type: vehicle?.type,
      location: vehicle?.location,
      licensePlate: vehicle?.licensePlate || "",
      tuv: formatDateForInput(vehicle?.tuv),
      service: formatDateForInput(vehicle?.service),
      tires: formatDateForInput(vehicle?.tires),
      remarks: vehicle?.remarks || "",
    });
  }, [vehicle, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    const vehicleData: VehicleFormData = {
      name: values.name,
      type: values.type,
      location: values.location,
      licensePlate: values.licensePlate,
      tuv: new Date(values.tuv).toISOString(),
      service: new Date(values.service).toISOString(),
      tires: new Date(values.tires).toISOString(),
      remarks: values.remarks || "",
    };
    onSave(vehicleData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fahrzeugname</FormLabel>
              <FormControl>
                <Input placeholder="z.B., RTW-02" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Fahrzeugtyp</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Wählen Sie einen Fahrzeugtyp" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {vehicleTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                        {type}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Standort</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Wählen Sie einen Standort" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                        {location}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        
        <FormField
          control={form.control}
          name="licensePlate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kennzeichen</FormLabel>
              <FormControl>
                <Input placeholder="AUR-RD-123" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField
            control={form.control}
            name="tuv"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>TÜV</FormLabel>
                 <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="service"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Service</FormLabel>
                <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tires"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Reifen</FormLabel>
                <FormControl>
                    <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bemerkungen</FormLabel>
              <FormControl>
                <Textarea placeholder="Besonderheiten oder Hinweise zum Fahrzeug" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </div>
      </form>
    </Form>
  );
}
