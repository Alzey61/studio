"use client";

import * as React from "react";
import { format, addMonths, subMonths } from "date-fns";
import { de } from "date-fns/locale";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { ControllerRenderProps } from "react-hook-form";

import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Skeleton } from "./ui/skeleton";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";

type ResponsiveDatePickerProps = {
  field: ControllerRenderProps<any, any>;
};

function MobileDatePicker({ field, open, setOpen }: { field: ControllerRenderProps<any, any>, open: boolean, setOpen: (open: boolean) => void }) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [currentMonth, setCurrentMonth] = React.useState(new Date());

  const months = React.useMemo(() => {
    const baseDate = new Date();
    baseDate.setDate(1);
    const pastMonths = Array.from({ length: 12 }).map((_, i) => subMonths(baseDate, 12 - i));
    const futureMonths = Array.from({ length: 24 }).map((_, i) => addMonths(baseDate, i));
    return [...pastMonths, ...futureMonths];
  }, []);

  React.useEffect(() => {
    if (!api) {
      return;
    }
    const handleSelect = () => {
        setCurrentMonth(months[api.selectedScrollSnap()]);
    }
    api.on("select", handleSelect);
    return () => {
      api.off("select", handleSelect)
    };
  }, [api, months]);

  React.useEffect(() => {
    if (open && api) {
        const selectedDate = field.value || new Date();
        const yearDiff = selectedDate.getFullYear() - new Date().getFullYear();
        const monthDiff = selectedDate.getMonth() - new Date().getMonth();
        const scrollIndex = 12 + (yearDiff * 12 + monthDiff);
        api.scrollTo(scrollIndex, true);
        setCurrentMonth(months[scrollIndex]);
    }
  }, [open, api, field.value, months]);

  const handleSelect = (date: Date | undefined) => {
    field.onChange(date);
    setOpen(false);
  };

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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{triggerButton}</DialogTrigger>
      <DialogContent className="p-0 w-full max-w-sm">
        <Carousel setApi={setApi} className="w-full">
          <DialogHeader className="p-4 pb-0">
             <div className="flex items-center justify-center relative">
                <CarouselPrevious className="absolute left-0" />
                <DialogTitle className="text-center font-medium">
                  {format(currentMonth, "MMMM yyyy", { locale: de })}
                </DialogTitle>
                <CarouselNext className="absolute right-0"/>
              </div>
          </DialogHeader>
          <CarouselContent className="p-4">
            {months.map((month, index) => (
              <CarouselItem key={index}>
                <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={handleSelect}
                    month={month}
                    locale={de}
                    className="p-0"
                    classNames={{
                        nav: "hidden",
                        caption: "hidden",
                    }}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </DialogContent>
    </Dialog>
  );
}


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

  if (isMobile) {
      return <MobileDatePicker field={field} open={open} setOpen={setOpen} />;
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
