"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { de } from 'date-fns/locale';
import { parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import { Checkbox } from "./ui/checkbox";

const formSchema = z.object({
  name: z.string().min(2, { message: "Name muss mindestens 2 Zeichen lang sein." }),
  type: z.enum(vehicleTypes, { required_error: "Bitte wählen Sie einen Fahrzeugtyp aus." }),
  location: z.enum(locations, { required_error: "Bitte wählen Sie einen Standort aus." }),
  licensePlate: z.string().min(2, { message: "Kennzeichen muss mindestens 2 Zeichen lang sein." }),
  tuv: z.date({ required_error: "TÜV-Datum ist erforderlich." }),
  service: z.date({ required_error: "Service-Datum ist erforderlich." }),
  tires: z.date({ required_error: "Reifenwechseldatum ist erforderlich." }),
  remarks: z.string().optional(),
  isReplacement: z.boolean().optional(),
});

type VehicleFormData = Omit<Vehicle, 'id' | 'defects' | 'updatedAt'>;

type VehicleFormProps = {
  vehicle: Vehicle | null;
  onSave: (data: VehicleFormData) => void;
  onCancel: () => void;
};

export function VehicleForm({ vehicle, onSave, onCancel }: VehicleFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: vehicle?.name || "",
      type: vehicle?.type,
      location: vehicle?.location,
      licensePlate: vehicle?.licensePlate || "",
      tuv: vehicle ? parseISO(vehicle.tuv) : new Date(),
      service: vehicle ? parseISO(vehicle.service) : new Date(),
      tires: vehicle ? parseISO(vehicle.tires) : new Date(),
      remarks: vehicle?.remarks || "",
      isReplacement: vehicle?.isReplacement || false,
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const vehicleData: VehicleFormData = {
      name: values.name,
      type: values.type,
      location: values.location,
      licensePlate: values.licensePlate,
      tuv: values.tuv.toISOString(),
      service: values.service.toISOString(),
      tires: values.tires.toISOString(),
      remarks: values.remarks || "",
      isReplacement: values.isReplacement,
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
                <Input placeholder="z.B., AUR-RD 123" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="tuv"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>TÜV</FormLabel>
                   <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP", { locale: de })
                          ) : (
                            <span>Wählen Sie ein Datum</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                        locale={de}
                      />
                    </PopoverContent>
                  </Popover>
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
                   <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP", { locale: de })
                          ) : (
                            <span>Wählen Sie ein Datum</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                        locale={de}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>
        
         <FormField
          control={form.control}
          name="tires"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Reifenwechsel</FormLabel>
                <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP", { locale: de })
                      ) : (
                        <span>Wählen Sie ein Datum</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                    locale={de}
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bemerkungen</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Fügen Sie hier Bemerkungen zum Fahrzeug hinzu..."
                  className="resize-none"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="isReplacement"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>
                  Als Ersatzfahrzeug kennzeichnen
                </FormLabel>
              </div>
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
