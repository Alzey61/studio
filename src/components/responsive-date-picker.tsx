"use client";

import * as React from "react";
import { format } from "date-fns";
import { de } from "date-fns/locale";
import { Calendar as CalendarIcon } from "lucide-react";
import { ControllerRenderProps } from "react-hook-form";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "./ui/skeleton";

type ResponsiveDatePickerProps = {
  field: ControllerRenderProps<any, any>;
};

export function ResponsiveDatePicker({ field }: ResponsiveDatePickerProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);

  const handleSelect = (date: Date | undefined) => {
    field.onChange(date);
    setOpen(false);
  };
  
  if (isMobile === undefined) {
    return <Skeleton className="h-10 w-full" />;
  }

  const triggerButton = (
    <Button
      variant={"outline"}
      className={cn(
        "w-full justify-start text-left font-normal",
        !field.value && "text-muted-foreground"
      )}
    >
      <CalendarIcon className="mr-2 h-4 w-4" />
      {field.value ? format(field.value, "PPP", { locale: de }) : <span>Wählen Sie ein Datum</span>}
    </Button>
  );

  if (isMobile) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>{triggerButton}</DialogTrigger>
        <DialogContent className="w-auto p-0">
          <Calendar
            mode="single"
            selected={field.value}
            onSelect={handleSelect}
            initialFocus
            locale={de}
            numberOfMonths={12}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar
          mode="single"
          selected={field.value}
          onSelect={handleSelect}
          initialFocus
          locale={de}
        />
      </PopoverContent>
    </Popover>
  );
}
