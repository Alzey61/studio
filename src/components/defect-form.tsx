"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { defectCategories, defectCategoryLabels, type DefectCategory, defectSeverities, defectSeverityLabels, DefectSeverity } from "@/lib/types";

const formSchema = z.object({
  description: z.string().min(5, { message: "Beschreibung muss mindestens 5 Zeichen lang sein." }),
  category: z.enum(defectCategories, { required_error: "Bitte wählen Sie eine Kategorie."}),
  severity: z.enum(defectSeverities, { required_error: "Bitte wählen Sie eine Dringlichkeit."}),
});

type DefectFormProps = {
  onAddDefect: (description: string, category: DefectCategory, severity: DefectSeverity) => void;
};

export function DefectForm({ onAddDefect }: DefectFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      category: "vehicle",
      severity: "nicht-erheblich",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddDefect(values.description, values.category, values.severity);
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormLabel>Neuer Mangel</FormLabel>
              <FormControl>
                <Input placeholder="Mangel beschreiben..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Kategorie</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex items-center gap-4"
                >
                  {defectCategories.map(category => (
                    <FormItem key={category} className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={category} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        {defectCategoryLabels[category]}
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="severity"
          render={({ field }) => (
            <FormItem className="space-y-3">
              <FormLabel>Dringlichkeit</FormLabel>
              <FormControl>
                <RadioGroup
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  className="flex items-center gap-4"
                >
                  {defectSeverities.map(severity => (
                    <FormItem key={severity} className="flex items-center space-x-2 space-y-0">
                      <FormControl>
                        <RadioGroupItem value={severity} />
                      </FormControl>
                      <FormLabel className="font-normal">
                        {defectSeverityLabels[severity]}
                      </FormLabel>
                    </FormItem>
                  ))}
                </RadioGroup>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          <PlusCircle className="h-4 w-4 mr-2" />
          Mangel hinzufügen
        </Button>
      </form>
    </Form>
  );
}
