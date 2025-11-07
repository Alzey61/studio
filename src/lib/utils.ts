import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { isPast, parseISO } from "date-fns";
import type { Vehicle } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isOperational = (vehicle: Vehicle) => {
    const hasActiveDefects = vehicle.defects.some(d => !d.isResolved);
    const isTuvOverdue = isPast(parseISO(vehicle.tuv));
    const isServiceOverdue = isPast(parseISO(vehicle.service));
    
    return !hasActiveDefects && !isTuvOverdue && !isServiceOverdue;
}
