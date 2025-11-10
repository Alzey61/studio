"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import React from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import type { Vehicle } from "@/lib/types";

const formSchema = z.object({
  remarks: z.string().optional(),
});

type RemarkFormProps = {
  vehicle: Vehicle | null;
  onSave: (vehicleId: string, remarks: string) => void;
  onCancel: () => void;
};

export function RemarkForm({ vehicle, onSave, onCancel }: RemarkFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      remarks: vehicle?.remarks || "",
    },
  });

  React.useEffect(() => {
    // Reset the form when the vehicle prop changes
    form.reset({
        remarks: vehicle?.remarks || "",
    });
  }, [vehicle, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (vehicle) {
        onSave(vehicle.id, values.remarks || "");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="remarks"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bemerkung für {vehicle?.name}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Fügen Sie hier Bemerkungen zum Fahrzeug hinzu..."
                  className="resize-none min-h-[120px]"
                  {...field}
                />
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
