"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";

const formSchema = z.object({
  description: z.string().min(5, { message: "Beschreibung muss mindestens 5 Zeichen lang sein." }),
});

type DefectFormProps = {
  onAddDefect: (description: string) => void;
};

export function DefectForm({ onAddDefect }: DefectFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddDefect(values.description);
    form.reset();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-start gap-2">
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem className="flex-1">
              <FormControl>
                <Input placeholder="Neuen Mangel beschreiben..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" size="icon">
          <PlusCircle className="h-4 w-4" />
          <span className="sr-only">Mangel hinzufügen</span>
        </Button>
      </form>
    </Form>
  );
}
