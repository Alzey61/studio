import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { isPast, parseISO } from "date-fns";
import type { Vehicle } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const isOperational = (vehicle: Vehicle) => {
    const hasSignificantDefects = vehicle.defects.some(d => !d.isResolved && d.severity === 'erheblich');
    const isTuvOverdue = vehicle.tuv ? isPast(parseISO(vehicle.tuv)) : false;
    const isServiceOverdue = vehicle.service ? isPast(parseISO(vehicle.service)) : false;
    
    return !hasSignificantDefects && !isTuvOverdue && !isServiceOverdue;
}
